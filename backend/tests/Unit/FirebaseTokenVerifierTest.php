<?php

namespace Tests\Unit;

use App\Exceptions\FirebaseVerifierUnavailable;
use App\Exceptions\InvalidFirebaseToken;
use App\Services\FirebaseTokenVerifier;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class FirebaseTokenVerifierTest extends TestCase
{
    public function test_it_accepts_a_valid_firebase_signature_and_project_claims(): void
    {
        [$privateKey, $certificate] = $this->createSigningPair();
        $this->prepareCertificateResponse($certificate);
        config(['services.firebase.project_id' => 'say-auto-test']);

        $claims = $this->validClaims();
        $verifiedClaims = app(FirebaseTokenVerifier::class)->verify($this->makeToken($privateKey, $claims));

        $this->assertSame($claims, $verifiedClaims);
    }

    public function test_it_rejects_a_token_for_a_different_firebase_project(): void
    {
        [$privateKey, $certificate] = $this->createSigningPair();
        $this->prepareCertificateResponse($certificate);
        config(['services.firebase.project_id' => 'say-auto-test']);

        $claims = $this->validClaims();
        $claims['aud'] = 'another-project';

        $this->expectException(InvalidFirebaseToken::class);
        app(FirebaseTokenVerifier::class)->verify($this->makeToken($privateKey, $claims));
    }

    public function test_it_verifies_test_users_through_the_local_auth_emulator(): void
    {
        config(['services.firebase.auth_emulator_host' => '127.0.0.1:9099']);
        Http::fake([
            '*accounts:lookup?key=demo-api-key' => Http::response([
                'users' => [[
                    'localId' => 'emulator-user-1',
                    'email' => 'client.test@example.com',
                    'displayName' => 'Client test',
                ]],
            ]),
        ]);

        $claims = app(FirebaseTokenVerifier::class)->verify('emulator-id-token');

        $this->assertSame('emulator-user-1', $claims['sub']);
        $this->assertSame('client.test@example.com', $claims['email']);
        $this->assertSame('Client test', $claims['name']);
    }

    public function test_it_refuses_an_auth_emulator_host_outside_loopback(): void
    {
        config(['services.firebase.auth_emulator_host' => 'example.com:9099']);

        $this->expectException(FirebaseVerifierUnavailable::class);
        app(FirebaseTokenVerifier::class)->verify('emulator-id-token');
    }

    /**
     * @return array{0: \OpenSSLAsymmetricKey, 1: string}
     */
    private function createSigningPair(): array
    {
        $privateKey = openssl_pkey_new([
            'config' => __DIR__.'/../Fixtures/openssl.cnf',
            'private_key_type' => OPENSSL_KEYTYPE_RSA,
            'private_key_bits' => 2048,
        ]);
        $certificate = openssl_pkey_get_details($privateKey)['key'];

        return [$privateKey, $certificate];
    }

    private function prepareCertificateResponse(string $certificate): void
    {
        Cache::forget('firebase-auth-certificates:say-auto-test');
        Http::fake([
            'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com' => Http::response([
                'test-key' => $certificate,
            ]),
        ]);
    }

    /**
     * @return array<string, int|string>
     */
    private function validClaims(): array
    {
        $now = time();

        return [
            'aud' => 'say-auto-test',
            'iss' => 'https://securetoken.google.com/say-auto-test',
            'sub' => 'test-firebase-user',
            'email' => 'test@example.com',
            'iat' => $now,
            'auth_time' => $now,
            'exp' => $now + 3600,
        ];
    }

    /**
     * @param  array<string, int|string>  $claims
     */
    private function makeToken(\OpenSSLAsymmetricKey $privateKey, array $claims): string
    {
        $header = $this->base64Url(json_encode(['alg' => 'RS256', 'kid' => 'test-key'], JSON_THROW_ON_ERROR));
        $payload = $this->base64Url(json_encode($claims, JSON_THROW_ON_ERROR));
        openssl_sign($header.'.'.$payload, $signature, $privateKey, OPENSSL_ALGO_SHA256);

        return $header.'.'.$payload.'.'.$this->base64Url($signature);
    }

    private function base64Url(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}
