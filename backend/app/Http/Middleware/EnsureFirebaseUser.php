<?php

namespace App\Http\Middleware;

use App\Exceptions\FirebaseVerifierUnavailable;
use App\Exceptions\InvalidFirebaseToken;
use App\Models\User;
use App\Services\FirebaseTokenVerifier;
use Closure;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class EnsureFirebaseUser
{
    public function __construct(private readonly FirebaseTokenVerifier $verifier) {}

    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        if (! $token) {
            return response()->json(['message' => 'Authentification requise.'], JsonResponse::HTTP_UNAUTHORIZED);
        }

        try {
            $claims = $this->verifier->verify($token);
        } catch (InvalidFirebaseToken) {
            return response()->json(['message' => 'Jeton Firebase invalide ou expiré.'], JsonResponse::HTTP_UNAUTHORIZED);
        } catch (FirebaseVerifierUnavailable $exception) {
            report($exception);

            return response()->json(['message' => 'La vérification Firebase est temporairement indisponible.'], JsonResponse::HTTP_SERVICE_UNAVAILABLE);
        }

        $firebaseUid = $claims['sub'];
        $email = strtolower($claims['email']);
        $user = User::query()->where('firebase_uid', $firebaseUid)->first();

        if (! $user) {
            if (User::query()->where('email', $email)->exists()) {
                return response()->json(['message' => 'Cette adresse e-mail est déjà associée à un autre compte.'], JsonResponse::HTTP_CONFLICT);
            }

            try {
                $user = User::firstOrCreate(
                    ['firebase_uid' => $firebaseUid],
                    [
                        'name' => is_string($claims['name'] ?? null) && $claims['name'] !== ''
                            ? $claims['name']
                            : Str::before($email, '@'),
                        'email' => $email,
                        'password' => Str::random(64),
                    ],
                );
            } catch (UniqueConstraintViolationException) {
                $user = User::query()->where('firebase_uid', $firebaseUid)->first();
                if (! $user) {
                    return response()->json(['message' => 'Cette adresse e-mail est déjà associée à un autre compte.'], JsonResponse::HTTP_CONFLICT);
                }
            }
        }

        $request->setUserResolver(static fn (): User => $user);

        return $next($request);
    }
}
