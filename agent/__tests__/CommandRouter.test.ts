import { CommandRouter } from '../CommandRouter';

// Mock useAppStore
jest.mock('../../store/useAppStore', () => ({
  useAppStore: {
    getState: () => ({
      addLogEntry: jest.fn(),
    }),
  },
}));

describe('CommandRouter', () => {
  it('should reject a command not in the allowlist', async () => {
    const result = await CommandRouter.validateAndRoute('deleteDatabase', {});
    expect(result.status).toBe('FAILED');
    expect(result.reason).toBe('not_in_allowlist');
  });

  it('should reject a command with invalid parameters', async () => {
    const result = await CommandRouter.validateAndRoute('navigate', { screen: 'wrong_screen' });
    expect(result.status).toBe('FAILED');
    expect(result.reason).toBe('invalid_params');
  });

  it('should require confirmation for sensitive commands', async () => {
    const result = await CommandRouter.validateAndRoute('setPreference', { key: 'theme', value: 'dark' });
    expect(result.status).toBe('PENDING_CONFIRMATION');
    expect(result.needsConfirmation).toBe(true);
  });

  it('should execute immediate commands without confirmation', async () => {
    const result = await CommandRouter.validateAndRoute('navigate', { screen: 'explore' });
    expect(result.status).toBe('EXECUTED');
    expect(result.needsConfirmation).toBeFalsy();
  });

  it('should allow opening the flyout', async () => {
    const result = await CommandRouter.validateAndRoute('openFlyout', {});
    expect(result.status).toBe('EXECUTED');
  });

  it('should allow showing an alert with valid params', async () => {
    const result = await CommandRouter.validateAndRoute('showAlert', { title: 'Test', message: 'Hello' });
    expect(result.status).toBe('EXECUTED');
  });

  it('should reject showAlert with missing params', async () => {
    const result = await CommandRouter.validateAndRoute('showAlert', { title: 'Test' });
    expect(result.status).toBe('FAILED');
    expect(result.reason).toBe('invalid_params');
  });
});
