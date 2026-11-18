<?php

// de prijzen staan in de database en zijn aan te passen in het beheer (App\Services\Prijzen).
// hier staat alleen nog de formula bovenop de onderdelen (0 = uit)
return [
    'formula' => [
        'width_per_cm'    => 0,
        'saved_percentage' => 0, // alleen positief
        'delivery'          => 0,
    ],
];
