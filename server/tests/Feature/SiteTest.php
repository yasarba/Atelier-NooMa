<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SiteTest extends TestCase
{
    use RefreshDatabase;

    // $seed only works when this class migrates first
    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_the_start_page_goes_to_the_beheer(): void
    {
        $this->get('/')->assertRedirect('/beheer');
    }

    public function test_the_site_gets_what_sofa_ts_has(): void
    {
        $data = json_decode(file_get_contents(database_path('data/sofa.json')), true);

        $this->getJson('/api/site')
            ->assertOk()
            ->assertJsonPath('basePrice', $data['basePrice'])
            ->assertJsonPath('seats.0.price', $data['seats'][0]['price'])
            ->assertJsonCount(count($data['materials']), 'materials')
            ->assertJsonCount(count($data['colors']), 'colors')
            ->assertJsonCount(count($data['rent']), 'rent');
    }
}
