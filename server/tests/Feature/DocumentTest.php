<?php

namespace Tests\Feature;

use App\Filament\Resources\Documents\DocumentResource;
use App\Filament\Resources\Documents\Pages\ManageDocuments;
use App\Models\Admin;
use App\Models\Document;
use Filament\Actions\CreateAction;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

class DocumentTest extends TestCase
{
    use RefreshDatabase;

    private const PDF = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF";

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake(Document::DISK);
    }

    private function login(): void
    {
        $this->actingAs(Admin::create(['name' => 'Test', 'email' => 'test@example.com', 'password' => 'test']), 'admin');
    }

    private function document(string $path = 'documents/chair.jpg'): Document
    {
        Storage::disk(Document::DISK)->put($path, 'file contents');

        return Document::create(['name' => 'Product image', 'original_name' => 'chair.jpg', 'file_path' => $path]);
    }

    public function test_the_files_need_a_login(): void
    {
        $this->get(DocumentResource::getUrl())->assertRedirect('/beheer/login');
    }

    public function test_the_list_shows_stored_files(): void
    {
        $this->login();
        $document = $this->document();

        $this->get(DocumentResource::getUrl())->assertOk()->assertSee('Product image');
        Livewire::test(ManageDocuments::class)->assertCanSeeTableRecords([$document]);
    }

    public function test_an_upload_is_stored_with_its_original_name(): void
    {
        $this->login();

        Livewire::test(ManageDocuments::class)
            ->callAction(CreateAction::class, [
                'name' => 'Product image',
                'file_path' => UploadedFile::fake()->createWithContent('chair.pdf', self::PDF),
            ])
            ->assertHasNoActionErrors();

        $document = Document::sole();

        $this->assertStringStartsWith('documents/', $document->file_path);
        $this->assertSame('chair.pdf', $document->original_name);
        Storage::disk(Document::DISK)->assertExists($document->file_path);
    }

    public function test_other_file_types_are_refused(): void
    {
        $this->login();

        Livewire::test(ManageDocuments::class)
            ->callAction(CreateAction::class, [
                'name' => 'Not allowed',
                'file_path' => UploadedFile::fake()->create('script.svg', 1, 'image/svg+xml'),
            ])
            ->assertHasActionErrors(['file_path']);

        $this->assertSame(0, Document::count());
        $this->assertEmpty(Storage::disk(Document::DISK)->allFiles('documents'));
    }

    public function test_renaming_and_replacing_removes_the_old_file(): void
    {
        $this->login();
        $document = $this->document('documents/old.jpg');

        // like the screen: take the old file out, then drop in the new one
        Livewire::test(ManageDocuments::class)
            ->mountAction(TestAction::make('edit')->table($document))
            ->fillForm(['file_path' => []])
            ->fillForm([
                'name' => 'New name',
                'file_path' => UploadedFile::fake()->createWithContent('new.pdf', self::PDF),
            ])
            ->callMountedAction()
            ->assertHasNoActionErrors();

        $document->refresh();

        $this->assertSame('New name', $document->name);
        $this->assertSame('new.pdf', $document->original_name);
        Storage::disk(Document::DISK)->assertMissing('documents/old.jpg');
        Storage::disk(Document::DISK)->assertExists($document->file_path);
    }

    public function test_a_file_downloads_with_its_original_name(): void
    {
        $this->login();
        $document = $this->document();

        Livewire::test(ManageDocuments::class)
            ->callAction(TestAction::make('download')->table($document))
            ->assertFileDownloaded('chair.jpg');
    }

    public function test_a_missing_file_gives_a_message_not_an_error(): void
    {
        $this->login();
        $document = $this->document();
        Storage::disk(Document::DISK)->delete($document->file_path);

        Livewire::test(ManageDocuments::class)
            ->callAction(TestAction::make('download')->table($document))
            ->assertNotified('Bestand niet gevonden');
    }

    public function test_deleting_removes_the_file_too(): void
    {
        $this->login();
        $document = $this->document();

        Livewire::test(ManageDocuments::class)->callAction(TestAction::make('delete')->table($document));

        $this->assertModelMissing($document);
        Storage::disk(Document::DISK)->assertMissing('documents/chair.jpg');
    }
}
