<?php

namespace App\Services;

use InvalidArgumentException;

/**
 * Rekent de prijs van een bank uit op de server.
 * Spiegelt src/lib/pricing.ts van de webshop.
 * De browser stuurt alleen de keuzes, nooit een bedrag.
 */
class PrijsBerekening
{
    public function __construct(private array $prijzen)
    {
    }

    /**
     * @param  array  $c  ['seats'=>2, 'left'=>'arm', 'right'=>'arm', 'stool'=>false, 'material'=>'basis', 'color'=>'ink']
     * @return array{regels: array<int, array{naam: string, cent: int}>, subtotaal_cent: int, totaal_cent: int, beschrijving: string}
     */
    public function calculate(array $c): array
    {
        $p = $this->prijzen;

        $seats = is_numeric($c['seats'] ?? null) ? (int) $c['seats'] : 0;
        $left = $this->stringValue($c['left'] ?? null);
        $right = $this->stringValue($c['right'] ?? null);
        $stool = filter_var($c['stool'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $kleurKey = $this->stringValue($c['color'] ?? null);
        $mat = $p['materials'][$this->stringValue($c['material'] ?? null)] ?? null;
        $kleur = $p['colors'][$kleurKey] ?? null;

        if (! isset($p['seats'][$seats]) || ! isset($p['ends'][$left]) || ! isset($p['ends'][$right]) || ! $mat || ! $kleur) {
            throw new InvalidArgumentException('Ongeldige keuze');
        }

        $delen = [['Onderstel', $p['base_price']]];
        $bekleed = [["Zitting {$seats}-persoons", $p['seats'][$seats]]];
        if ($left !== 'open') {
            $bekleed[] = [$p['ends_naam'][$left] . ' links', $p['ends'][$left]];
        }
        if ($right !== 'open') {
            $bekleed[] = [$p['ends_naam'][$right] . ' rechts', $p['ends'][$right]];
        }
        if ($stool) {
            $bekleed[] = ['Voetenbank', $p['stool_price']];
        }
        $delen = array_merge($delen, $bekleed);

        // stoftoeslag over de beklede delen, afgerond op 5 euro (zoals pricing.ts)
        if ($mat['factor'] != 1) {
            $basis = array_sum(array_column($bekleed, 1));
            $toeslag = (int) (round($basis * ($mat['factor'] - 1) / 5) * 5);
            $delen[] = ['Stof ' . strtolower($mat['naam']), $toeslag];
        }

        // formule (config/prijzen.php -> 'formule')
        $f = $p['formule'] ?? [];
        $m = $p['maten_cm'];
        $breedte = $seats * $m['seat'] + ($left === 'open' ? 0 : $m[$left]) + ($right === 'open' ? 0 : $m[$right]);

        if (($f['per_cm_breedte'] ?? 0) > 0) {
            $delen[] = ["Breedte {$breedte} cm", $breedte * $f['per_cm_breedte']];
        }
        if (($f['opslag_percentage'] ?? 0) > 0) {
            $subtotaal = array_sum(array_column($delen, 1));
            $delen[] = ['Opslag ' . $f['opslag_percentage'] . '%', $subtotaal * $f['opslag_percentage'] / 100];
        }
        $leveringCent = 0;
        if (($f['levering'] ?? 0) > 0) {
            $leveringCent = (int) round($f['levering'] * 100);
            $delen[] = ['Levering', $f['levering']];
        }

        $regels = array_map(
            fn (array $d) => ['naam' => $d[0], 'cent' => (int) round($d[1] * 100)],
            $delen
        );
        $totaalCent = (int) array_sum(array_column($regels, 'cent'));

        return [
            'regels' => $regels,
            'subtotaal_cent' => $totaalCent - $leveringCent,
            'totaal_cent' => $totaalCent,
            'beschrijving' => 'Bank nr. 1, ' . $mat['naam'] . ', ' . strtolower($kleur),
        ];
    }

    private function stringValue(mixed $waarde): string
    {
        return is_string($waarde) ? $waarde : '';
    }
}
