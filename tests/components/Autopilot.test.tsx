import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '@/App';
import { loadOpportunities } from '@/utils/localStorage';

const email = 'From: Lantern Labs <team@example.org>\nSubject: Winter Internship\n\nApply by tomorrow.\n- Submit your resume';

function openAutopilot() {
  fireEvent.click(screen.getByRole('tab', { name: 'Autopilot' }));
  fireEvent.click(screen.getByRole('button', { name: /Launch Autopilot/ }));
  return within(screen.getByRole('dialog', { name: 'Email Autopilot' }));
}

async function scan(dialog: ReturnType<typeof within>, text: string) {
  fireEvent.change(dialog.getByLabelText('Email text to scan'), { target: { value: text } });
  fireEvent.click(dialog.getByRole('button', { name: /Scan for Opportunities/ }));
  return dialog.findByRole('button', { name: /Import .*Selected/ });
}

describe('Autopilot in the command center', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '#dashboard');
  });

  it('scans, imports once, updates the header, and identifies the saved email after reload', async () => {
    const app = render(<App />);
    const originalCount = loadOpportunities().length;
    const dialog = openAutopilot();
    const importButton = await scan(dialog, [email, email].join('\n\n'));
    expect(dialog.getByText('⚠️ Likely duplicate')).toBeInTheDocument();
    expect(importButton).toHaveTextContent('Import 1 Selected');
    fireEvent.click(importButton);
    expect(await dialog.findByText('1 opportunity imported!')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'View Dashboard' }));
    expect(screen.getByRole('tab', { name: 'Dashboard' })).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByRole('banner')).getByLabelText(`Total: ${originalCount + 1}`)).toBeInTheDocument();
    expect(screen.getByText('From email')).toBeInTheDocument();
    expect(loadOpportunities().filter(item => item.title === 'Winter Internship')).toHaveLength(1);
    app.unmount();

    render(<App />);
    const reopened = openAutopilot();
    expect(await scan(reopened, email)).toBeDisabled();
    expect(reopened.getByText('⚠️ Likely duplicate')).toBeInTheDocument();
    expect(reopened.queryByRole('button', { name: 'Edit and import Winter Internship' })).toBeNull();
  });

  it('keeps the review selection across an individual edit and enforces required fields', async () => {
    render(<App />);
    const dialog = openAutopilot();
    const incomplete = 'From: Lantern Labs <team@example.org>\nSubject: Moonlight Analyst Role\n\nPlease submit your resume.';
    await scan(dialog, [email, incomplete].join('\n\n'));
    expect(dialog.getByRole('checkbox', { name: /Select Moonlight Analyst Role/ })).toBeDisabled();
    fireEvent.click(dialog.getByRole('button', { name: 'Edit and import Moonlight Analyst Role' }));

    const form = within(screen.getByRole('dialog', { name: 'Review Imported Opportunity' }));
    const save = form.getByRole('button', { name: /Add Opportunity/ });
    fireEvent.click(save);
    expect(form.getByText('Deadline is required')).toBeInTheDocument();
    fireEvent.change(form.getByLabelText('Deadline *'), { target: { value: '2027-01-12T12:00' } });
    fireEvent.click(save);

    const resumed = within(screen.getByRole('dialog', { name: 'Email Autopilot' }));
    expect(resumed.getByText('1 imported individually.')).toBeInTheDocument();
    expect(resumed.getByRole('checkbox', { name: /Select Winter Internship/ })).toBeChecked();
    expect(resumed.queryByRole('button', { name: 'Edit and import Moonlight Analyst Role' })).toBeNull();
    expect(loadOpportunities().find(item => item.title === 'Moonlight Analyst Role')).toMatchObject({ source: 'email' });
  });

  it('reads a local plain-text .eml and lets users opt out before import', async () => {
    render(<App />);
    const dialog = openAutopilot();
    const input = dialog.getByLabelText('Upload .txt or .eml file');
    const file = new File([email], 'sample.eml', { type: 'message/rfc822' });
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(dialog.getByLabelText('Email text to scan')).toHaveValue(email));
    fireEvent.click(dialog.getByRole('button', { name: /Scan for Opportunities/ }));
    const button = await dialog.findByRole('button', { name: /Import 1 Selected/ });
    fireEvent.click(dialog.getByRole('button', { name: 'Deselect all' }));
    expect(button).toBeDisabled();
    fireEvent.click(dialog.getByRole('button', { name: 'Select all ready' }));
    expect(button).toBeEnabled();
  });

  it('opens from the keyboard and cancels a queued scan without leaking results into reopening', async () => {
    render(<App />);
    fireEvent.keyDown(window, { key: 'e' });
    const dialog = within(screen.getByRole('dialog', { name: 'Email Autopilot' }));
    fireEvent.change(dialog.getByLabelText('Email text to scan'), { target: { value: email } });
    fireEvent.click(dialog.getByRole('button', { name: /Scan for Opportunities/ }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    const reopened = openAutopilot();
    expect(reopened.getByLabelText('Email text to scan')).toHaveValue('');
    expect(reopened.getByRole('button', { name: /Scan for Opportunities/ })).toBeDisabled();
  });
});
