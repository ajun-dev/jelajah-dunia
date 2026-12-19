import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Badge } from '@/presentation/components/Badge';
import { Button } from '@/presentation/components/Button';
import { Dialog } from '@/presentation/components/Dialog';
import { ErrorBoundary } from '@/presentation/components/ErrorBoundary';
import { ProgressBar } from '@/presentation/components/ProgressBar';

function BrokenComponent(): ReactElement {
  throw new Error('Simulated crash');
}

describe('Accessible UI primitives', () => {
  it('renders native Button with tactile >=48px target classes and triggers click', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Mulai Jelajah</Button>);

    const button = screen.getByRole('button', { name: 'Mulai Jelajah' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button.className).toContain('min-h-12');
    expect(button.className).toContain('min-w-12');

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders native Dialog with accessible title and closes via close button', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <Dialog open title="Detail Negara" closeLabel="Tutup jendela" onClose={handleClose}>
        <p>Konten negara contoh</p>
      </Dialog>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Detail Negara' });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('Konten negara contoh')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tutup jendela' }));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('renders ProgressBar using native <progress> with zero inline style attributes', () => {
    render(<ProgressBar value={3} max={5} label="Kemajuan kuis" />);

    const progress = screen.getByRole('progressbar', { name: 'Kemajuan kuis' });
    expect(progress).toHaveAttribute('value', '3');
    expect(progress).toHaveAttribute('max', '5');
    expect(progress.getAttribute('style')).toBeNull();
    expect(screen.getByText('3 / 5')).toBeInTheDocument();
  });

  it('renders Badge with semantic text', () => {
    render(<Badge tone="leaf">Sudah Dikunjungi</Badge>);
    expect(screen.getByText('Sudah Dikunjungi')).toBeInTheDocument();
  });

  it('catches runtime render errors inside ErrorBoundary and displays Indonesian recovery UI', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onReset = vi.fn();

    render(
      <ErrorBoundary onReset={onReset}>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/Peta sedang beristirahat/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Muat Ulang JelajahDunia/i }));
    expect(onReset).toHaveBeenCalledTimes(1);

    consoleErrorSpy.mockRestore();
  });
});
