<?php

namespace App\Services;

use InvalidArgumentException;

// works out the price of a sofa the same way src/lib/pricing.ts does on the site.
// the browser only sends the choices, never an amount. the line names are dutch because customers read them
class PriceCalculator
{
    // the fabric surcharge rounds to whole fives, like src/lib/pricing.ts
    private const PRICE_STEP = 5;

    public function __construct(private array $prices) {}

    /**
     * @param  array  $config  ['seats' => 2, 'left' => 'arm', 'right' => 'arm', 'stool' => false,
     *                         'material' => 'basic', 'color' => 'ink']
     * @return array{lines: array<int, array{name: string, cents: int}>, total_cents: int, description: string}
     */
    public function calculate(array $config): array
    {
        $prices = $this->prices;

        $seats = is_numeric($config['seats'] ?? null) ? (int) $config['seats'] : 0;
        $left = $this->text($config['left'] ?? null);
        $right = $this->text($config['right'] ?? null);
        $stool = filter_var($config['stool'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $material = $prices['materials'][$this->text($config['material'] ?? null)] ?? null;
        $colorName = $prices['colors'][$this->text($config['color'] ?? null)] ?? null;

        if (
            ! isset($prices['seats'][$seats]) ||
            ! isset($prices['ends'][$left]) ||
            ! isset($prices['ends'][$right]) ||
            ! $material ||
            ! $colorName
        ) {
            throw new InvalidArgumentException('Not a sofa we sell');
        }

        $lines = [['Onderstel', $prices['base_price']]];
        $upholstered = [["Zitting {$seats}-persoons", $prices['seats'][$seats]]];
        if ($left !== 'open') {
            $upholstered[] = [$prices['end_names'][$left].' links', $prices['ends'][$left]];
        }
        if ($right !== 'open') {
            $upholstered[] = [$prices['end_names'][$right].' rechts', $prices['ends'][$right]];
        }
        if ($stool) {
            $upholstered[] = ['Voetenbank', $prices['stool_price']];
        }
        $lines = array_merge($lines, $upholstered);

        // the fabric surcharge only counts the upholstered parts
        if ($material['factor'] != 1) {
            $upholsteredTotal = array_sum(array_column($upholstered, 1));
            $surcharge =
                (int) (round(($upholsteredTotal * ($material['factor'] - 1)) / self::PRICE_STEP) * self::PRICE_STEP);
            $lines[] = ['Stof '.strtolower($material['name']), $surcharge];
        }

        $formula = $prices['formula'] ?? [];
        $sizes = $prices['sizes_cm'];
        $width =
            $seats * $sizes['seat'] + ($left === 'open' ? 0 : $sizes[$left]) + ($right === 'open' ? 0 : $sizes[$right]);

        if (($formula['per_cm_width'] ?? 0) > 0) {
            $lines[] = ["Breedte {$width} cm", $width * $formula['per_cm_width']];
        }
        if (($formula['markup_percentage'] ?? 0) > 0) {
            $subtotal = array_sum(array_column($lines, 1));
            $lines[] = [
                'Opslag '.$formula['markup_percentage'].'%',
                ($subtotal * $formula['markup_percentage']) / 100,
            ];
        }
        if (($formula['delivery'] ?? 0) > 0) {
            $lines[] = ['Levering', $formula['delivery']];
        }

        $pricedLines = array_map(
            fn (array $line) => ['name' => $line[0], 'cents' => (int) round($line[1] * 100)],
            $lines,
        );

        return [
            'lines' => $pricedLines,
            'total_cents' => (int) array_sum(array_column($pricedLines, 'cents')),
            'description' => 'Bank nr. 1, '.$material['name'].', '.strtolower($colorName),
        ];
    }

    private function text(mixed $value): string
    {
        return is_string($value) ? $value : '';
    }
}
