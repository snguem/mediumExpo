<?php

namespace App\Models;

class response
{

    public function __construct(
        public bool $success,
        public string $message,
        public mixed $payload = null,
        public mixed $metadata = null,
        public mixed $other = null,
        public string $status,
        public int $statusCode = 200,
    ) {}

    // Méthode optionnelle pour convertir l'objet en tableau pour Laravel
    public function toArray(): array
    {
        return [
            'success' => $this->success,
            'message' => $this->message,
            'payload' => $this->payload,
            'metadata' => $this->metadata,
            'other' => $this->other,
            'status' => $this->status,
            'statusCode' => $this->statusCode,
        ];
    }
}
