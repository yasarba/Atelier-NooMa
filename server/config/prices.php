<?php

// the prices live in the database and the admin changes them (App\Services\Prices).
// only the formula on top of the parts lives here, 0 turns a part of it off
return [
    'formula' => [
        'per_cm_width' => 0,
        'markup_percentage' => 0, // positive only
        'delivery' => 0,
    ],
];
