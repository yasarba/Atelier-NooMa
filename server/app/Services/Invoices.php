<?php

namespace App\Services;

use App\Mail\OrderPaid;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class Invoices
{
    // safe to call twice
    public function send(Order $order): void
    {
        $this->giveNumber($order);

        if (! $order->customer_email || ! $this->claimMail($order)) {
            return;
        }

        try {
            Mail::to($order->customer_email)->send(new OrderPaid($order));
        } catch (Throwable $error) {
            // a failed mail must not fail the webhook
            Order::whereKey($order->id)->update(['invoice_sent_at' => null]);
            Log::error('invoice mail failed', ['order' => $order->id, 'error' => $error->getMessage()]);
        }
    }

    private function giveNumber(Order $order): void
    {
        if ($order->invoice_number) {
            return;
        }

        DB::transaction(function () use ($order) {
            // locked so two webhooks cant take the same number
            $last = Order::whereNotNull('invoice_number')
                ->orderByDesc('invoice_number')
                ->lockForUpdate()
                ->value('invoice_number');

            Order::whereKey($order->id)
                ->whereNull('invoice_number')
                ->update(['invoice_number' => ($last ?? 0) + 1]);
        });

        $order->refresh();
    }

    // one mail even when mollie calls twice at once
    private function claimMail(Order $order): bool
    {
        $claimed = Order::whereKey($order->id)
            ->whereNull('invoice_sent_at')
            ->update(['invoice_sent_at' => now()]);

        return $claimed === 1;
    }
}
