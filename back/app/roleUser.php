<?php

namespace App;

enum roleUser: string
{
    case DEV = 'developer';
    case ADMIN = 'administrateur';
    case STUDENT = 'etudiant';
    case TEACHER = 'enseignant';
    case OTHER = 'autre';
}
