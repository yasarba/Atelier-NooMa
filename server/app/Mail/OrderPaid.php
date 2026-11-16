<?php

namespace App\Mail;

use App\Models\Order;
use App\Services\InvoicePdf;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class OrderPaid extends Mailable
{
    public function __construct(public Order $order) {}

    public function envelope(): Envelope
    {
        $number = $this->order->formatted_invoice_number;

        return new Envelope(subject: 'Uw bestelling bij '.config('app.name').' ('.$number.')');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.order-paid');
    }

    public function attachments(): array
    {
        $fileName = 'factuur-'.$this->order->formatted_invoice_number.'.pdf';

        return [
            Attachment::fromData(fn () => app(InvoicePdf::class)->render($this->order), $fileName)
                ->withMime('application/pdf'),
        ];
    }
}
