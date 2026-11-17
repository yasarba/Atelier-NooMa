<?php

namespace App\Services;

use InvalidArgumentException;

/**
 * Rekent de prijs van een bank uit op de server.
 * Spiegelt src/lib/pricing.ts van de webshop.
 * De browser stuurt alleen de keuzes, nooit een bedrag.
 */
class PriceCalculation
{
    /**
     * @param  array{
     *     base_price_cents: int,
     *     stool_price_cents: int,
     *     seats: array<int, int>,
     *     ends: array<string, int>,
     *     ends_naam: array<string, string>,
     *     materials: array<string, array{naam: string, factor_basis_points: int}>,
     *     colors: array<string, string>,
     *     maten_cm: array{seat: int, arm: int, head: int},
     *     formula: array{per_cm_breedte_cents: int, opslag_basis_points: int, levering_cents: int}
     * }  $prices
     */
    public function __construct(private array $prices) {}

    /**
     * @param  array  $configuration  Bankkeuzes uit de checkout
     * @return array{
     *     regels: list<array{naam: string, cent: int}>,
     *     subtotaal_cent: int,
     *     totaal_cent: int,
     *     beschrijving: string
     * }
     */
    public function calculate(array $configuration): array
    {
        $options = $this->validateConfiguration($configuration);
        $parts = $this->calculateBaseParts($options);
        $fabricSurcharge = $this->calculateFabricSurcharge($options);

        if ($fabricSurcharge !== null) {
            $parts[] = $fabricSurcharge;
        }

        [$parts, $deliveryCents] = $this->calculateFormula($parts, $options);

        return $this->buildResult($parts, $deliveryCents, $options);
    }

    /**
     * @return array{
     *     seats: int,
     *     left: string,
     *     right: string,
     *     stool: bool,
     *     material: array{naam: string, factor_basis_points: int},
     *     color: string
     * }
     */
    private function validateConfiguration(array $configuration): array
    {
        $seats = is_numeric($configuration['seats'] ?? null) ? (int) $configuration['seats'] : 0;
        $left = $this->stringValue($configuration['left'] ?? null);
        $right = $this->stringValue($configuration['right'] ?? null);
        $materialKey = $this->stringValue($configuration['material'] ?? null);
        $colorKey = $this->stringValue($configuration['color'] ?? null);
        $material = $this->prices['materials'][$materialKey] ?? null;
        $color = $this->prices['colors'][$colorKey] ?? null;

        if (
            ! isset($this->prices['seats'][$seats])
            || ! isset($this->prices['ends'][$left])
            || ! isset($this->prices['ends'][$right])
            || ! is_array($material)
            || ! is_string($color)
        ) {
            throw new InvalidArgumentException('Ongeldige keuze');
        }

        return [
            'seats' => $seats,
            'left' => $left,
            'right' => $right,
            'stool' => filter_var($configuration['stool'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'material' => $material,
            'color' => $color,
        ];
    }

    /**
     * @param  array{seats: int, left: string, right: string, stool: bool, material: array{naam: string, factor_basis_points: int}, color: string}  $options
     * @return list<array{naam: string, cent: int}>
     */
    private function calculateBaseParts(array $options): array
    {
        $parts = [
            ['naam' => 'Onderstel', 'cent' => $this->prices['base_price_cents']],
            [
                'naam' => "Zitting {$options['seats']}-persoons",
                'cent' => $this->prices['seats'][$options['seats']],
            ],
        ];

        foreach (['left' => 'links', 'right' => 'rechts'] as $side => $label) {
            $end = $options[$side];
            if ($end !== 'open') {
                $parts[] = [
                    'naam' => $this->prices['ends_naam'][$end].' '.$label,
                    'cent' => $this->prices['ends'][$end],
                ];
            }
        }

        if ($options['stool']) {
            $parts[] = ['naam' => 'Voetenbank', 'cent' => $this->prices['stool_price_cents']];
        }

        return $parts;
    }

    /**
     * Stoftoeslag over beklede delen, afgerond op de dichtstbijzijnde €5.
     *
     * @param  array{seats: int, left: string, right: string, stool: bool, material: array{naam: string, factor_basis_points: int}, color: string}  $options
     * @return array{naam: string, cent: int}|null
     */
    private function calculateFabricSurcharge(array $options): ?array
    {
        $factorBasisPoints = $options['material']['factor_basis_points'];
        if ($factorBasisPoints === 10000) {
            return null;
        }

        $upholsteredCents = $this->prices['seats'][$options['seats']];
        foreach ([$options['left'], $options['right']] as $end) {
            if ($end !== 'open') {
                $upholsteredCents += $this->prices['ends'][$end];
            }
        }
        if ($options['stool']) {
            $upholsteredCents += $this->prices['stool_price_cents'];
        }

        $surchargeSteps = $this->roundRatio(
            $upholsteredCents * ($factorBasisPoints - 10000),
            10000 * 500
        );

        return [
            'naam' => 'Stof '.strtolower($options['material']['naam']),
            'cent' => $surchargeSteps * 500,
        ];
    }

    /**
     * @param  list<array{naam: string, cent: int}>  $parts
     * @param  array{seats: int, left: string, right: string, stool: bool, material: array, color: string}  $options
     * @return array{0: list<array{naam: string, cent: int}>, 1: int}
     */
    private function calculateFormula(array $parts, array $options): array
    {
        $formula = $this->prices['formula'];
        $sizes = $this->prices['maten_cm'];
        $width = $options['seats'] * $sizes['seat']
            + ($options['left'] === 'open' ? 0 : $sizes[$options['left']])
            + ($options['right'] === 'open' ? 0 : $sizes[$options['right']]);

        if ($formula['per_cm_breedte_cents'] > 0) {
            $parts[] = [
                'naam' => "Breedte {$width} cm",
                'cent' => $width * $formula['per_cm_breedte_cents'],
            ];
        }

        if ($formula['opslag_basis_points'] > 0) {
            $subtotalCents = array_sum(array_column($parts, 'cent'));
            $parts[] = [
                'naam' => 'Opslag '.$this->formatPercentage($formula['opslag_basis_points']).'%',
                'cent' => $this->roundRatio($subtotalCents * $formula['opslag_basis_points'], 10000),
            ];
        }

        $deliveryCents = max(0, $formula['levering_cents']);
        if ($deliveryCents > 0) {
            $parts[] = ['naam' => 'Levering', 'cent' => $deliveryCents];
        }

        return [$parts, $deliveryCents];
    }

    /**
     * @param  list<array{naam: string, cent: int}>  $parts
     * @param  array{seats: int, left: string, right: string, stool: bool, material: array{naam: string, factor_basis_points: int}, color: string}  $options
     * @return array{
     *     regels: list<array{naam: string, cent: int}>,
     *     subtotaal_cent: int,
     *     totaal_cent: int,
     *     beschrijving: string
     * }
     */
    private function buildResult(array $parts, int $deliveryCents, array $options): array
    {
        $totalCents = array_sum(array_column($parts, 'cent'));

        return [
            'regels' => $parts,
            'subtotaal_cent' => $totalCents - $deliveryCents,
            'totaal_cent' => $totalCents,
            'beschrijving' => 'Bank nr. 1, '.$options['material']['naam'].', '.strtolower($options['color']),
        ];
    }

    private function roundRatio(int $numerator, int $denominator): int
    {
        if ($numerator < 0) {
            return -$this->roundRatio(-$numerator, $denominator);
        }

        return intdiv($numerator + intdiv($denominator, 2), $denominator);
    }

    private function formatPercentage(int $basisPoints): string
    {
        $percentage = number_format($basisPoints / 100, 2, '.', '');

        return rtrim(rtrim($percentage, '0'), '.');
    }

    private function stringValue(mixed $value): string
    {
        return is_string($value) ? $value : '';
    }
}
