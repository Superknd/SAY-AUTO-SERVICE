<?php

namespace App\Services;

use App\Exceptions\FirebaseVerifierUnavailable;
use App\Exceptions\InvalidFirebaseToken;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use JsonException;

class FirebaseTokenVerifier
{
    private const CERTIFICATES_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

    /**
     * @return array<string, mixed>
     */
    public function verify(string $token): array
    {
        $emulatorHost = (string) config('services.firebase.auth_emulator_host');
        if ($emulatorHost !== '') {
            return $this->verifyEmulatorToken($token, $emulatorHost);
        }

        $segments = explode('.', $token);
        if (count($segments) !== 3) {
            throw new InvalidFirebaseToken('Invalid Firebase token format.');
        }

        [$encodedHeader, $encodedPayload, $encodedSignature] = $segments;
        $header = $this->decodeJsonSegment($encodedHeader);
        $claims = $this->decodeJsonSegment($encodedPayload);
        $signature = $this->decodeSegment($encodedSignature);

        $projectId = (string) config('services.firebase.project_id');
        if ($projectId === '') {
            throw new FirebaseVerifierUnavailable('Firebase project ID is not configured.');
        }

        if (($header['alg'] ?? null) !== 'RS256' || ! is_string($header['kid'] ?? null)) {
            throw new InvalidFirebaseToken('Unsupported Firebase token signature.');
        }

        $certificate = $this->certificates($projectId)[$header['kid']] ?? null;
        if (! is_string($certificate) || openssl_verify(
            $encodedHeader.'.'.$encodedPayload,
            $signature,
            $certificate,
            OPENSSL_ALGO_SHA256
        ) !== 1) {
            throw new InvalidFirebaseToken('Firebase token signature is invalid.');
        }

        $now = time();
        $subject = $claims['sub'] ?? null;
        if (
            ($claims['aud'] ?? null) !== $projectId
            || ($claims['iss'] ?? null) !== "https://securetoken.google.com/{$projectId}"
            || ! is_string($subject)
            || $subject === ''
            || strlen($subject) > 128
            || ! is_numeric($claims['exp'] ?? null)
            || (int) $claims['exp'] <= $now
            || ! is_numeric($claims['iat'] ?? null)
            || (int) $claims['iat'] > $now + 60
            || ! is_numeric($claims['auth_time'] ?? null)
            || (int) $claims['auth_time'] > $now + 60
            || ! filter_var($claims['email'] ?? null, FILTER_VALIDATE_EMAIL)
        ) {
            throw new InvalidFirebaseToken('Firebase token claims are invalid or expired.');
        }

        return $claims;
    }

    /**
     * @return array<string, mixed>
     */
    private function verifyEmulatorToken(string $token, string $emulatorHost): array
    {
        if (! app()->environment('local', 'testing')) {
            throw new FirebaseVerifierUnavailable('The Firebase Auth Emulator is only allowed in local environments.');
        }

        $parts = parse_url(str_contains($emulatorHost, '://') ? $emulatorHost : "http://{$emulatorHost}");
        $host = strtolower($parts['host'] ?? '');
        if (
            ($parts['scheme'] ?? null) !== 'http'
            || ! in_array($host, ['127.0.0.1', 'localhost', '::1', '[::1]'], true)
            || ($parts['port'] ?? null) !== 9099
            || isset($parts['user'])
            || isset($parts['pass'])
            || isset($parts['query'])
            || isset($parts['fragment'])
            || ! in_array($parts['path'] ?? '', ['', '/'], true)
        ) {
            throw new FirebaseVerifierUnavailable('The Firebase Auth Emulator must use the local port 9099.');
        }

        $authority = in_array($host, ['::1', '[::1]'], true) ? '[::1]' : $host;
        $url = "http://{$authority}:9099/identitytoolkit.googleapis.com/v1/accounts:lookup?key=demo-api-key";

        try {
            $response = Http::timeout(5)
                ->withOptions(['allow_redirects' => false])
                ->post($url, ['idToken' => $token]);
        } catch (\Throwable $exception) {
            throw new FirebaseVerifierUnavailable('Firebase Auth Emulator could not be reached.', previous: $exception);
        }

        if ($response->status() >= 400 && $response->status() < 500) {
            throw new InvalidFirebaseToken('Firebase Auth Emulator rejected the token.');
        }

        if (! $response->successful()) {
            throw new FirebaseVerifierUnavailable('Firebase Auth Emulator returned an error.');
        }

        $emulatorUser = $response->json('users.0');
        if (
            ! is_array($emulatorUser)
            || ! is_string($emulatorUser['localId'] ?? null)
            || ! is_string($emulatorUser['email'] ?? null)
            || ! filter_var($emulatorUser['email'], FILTER_VALIDATE_EMAIL)
        ) {
            throw new InvalidFirebaseToken('Firebase Auth Emulator returned an invalid user.');
        }

        return [
            'sub' => $emulatorUser['localId'],
            'email' => $emulatorUser['email'],
            'name' => is_string($emulatorUser['displayName'] ?? null) ? $emulatorUser['displayName'] : '',
        ];
    }

    /**
     * @return array<string, string>
     */
    private function certificates(string $projectId): array
    {
        try {
            return Cache::remember("firebase-auth-certificates:{$projectId}", now()->addMinutes(50), function (): array {
                $response = Http::timeout(5)->get(self::CERTIFICATES_URL);
                if (! $response->successful() || ! is_array($response->json())) {
                    throw new FirebaseVerifierUnavailable('Firebase certificates could not be loaded.');
                }

                return $response->json();
            });
        } catch (FirebaseVerifierUnavailable $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            throw new FirebaseVerifierUnavailable('Firebase certificates could not be loaded.', previous: $exception);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJsonSegment(string $segment): array
    {
        try {
            $decoded = json_decode($this->decodeSegment($segment), true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            throw new InvalidFirebaseToken('Firebase token contains invalid JSON.', previous: $exception);
        }

        if (! is_array($decoded)) {
            throw new InvalidFirebaseToken('Firebase token contains invalid claims.');
        }

        return $decoded;
    }

    private function decodeSegment(string $segment): string
    {
        $padded = strtr($segment, '-_', '+/');
        $decoded = base64_decode($padded.str_repeat('=', (4 - strlen($padded) % 4) % 4), true);

        if ($decoded === false) {
            throw new InvalidFirebaseToken('Firebase token contains invalid base64 data.');
        }

        return $decoded;
    }
}
