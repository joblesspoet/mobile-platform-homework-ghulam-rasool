import { CommandRouter } from '../CommandRouter';
import { useAppStore } from '../../store/useAppStore';

// Mock useAppStore
const mockAddLogEntry = jest.fn();
jest.mock('../../store/useAppStore', () => ({
  useAppStore: {
    getState: () => ({
      addLogEntry: mockAddLogEntry,
    }),
  },
}));

describe('CommandRouter', () => {
  beforeEach(() => {
    mockAddLogEntry.mockClear();
  });

  it('should reject a command not in the allowlist and log it', async () => {
    const result = await CommandRouter.validateAndRoute('deleteDatabase', {});
    expect(result.status).toBe('FAILED');
    expect(mockAddLogEntry).toHaveBeenCalledWith(expect.objectContaining({
      command: 'deleteDatabase',
      status: 'FAILED',
      reason: 'not_in_allowlist'
    }));
  });

  it('should reject a command with invalid parameters and log it', async () => {
    const result = await CommandRouter.validateAndRoute('navigate', { screen: 'wrong_screen' });
    expect(result.status).toBe('FAILED');
    expect(mockAddLogEntry).toHaveBeenCalledWith(expect.objectContaining({
      command: 'navigate',
      status: 'FAILED',
      reason: 'invalid_params'
    }));
  });

  it('should require confirmation for sensitive commands and log pending status', async () => {
    const result = await CommandRouter.validateAndRoute('setPreference', { key: 'theme', value: 'dark' });
    expect(result.status).toBe('PENDING_CONFIRMATION');
    expect(mockAddLogEntry).toHaveBeenCalledWith(expect.objectContaining({
      command: 'setPreference',
      status: 'PENDING_CONFIRMATION'
    }));
  });

  it('should execute immediate commands without confirmation', async () => {
    const result = await CommandRouter.validateAndRoute('navigate', { screen: 'health' as any }); // Test a valid but hypothetical path or existing one
    // Let's use 'explore' which we know is valid
    const resultEx = await CommandRouter.validateAndRoute('navigate', { screen: 'explore' });
    expect(resultEx.status).toBe('EXECUTED');
  });

  it('should allow applyExploreFilter with valid params', async () => {
    const result = await CommandRouter.validateAndRoute('applyExploreFilter', { filter: 'popular' });
    expect(result.status).toBe('EXECUTED');
  });

  it('should require confirmation for exportAuditLog', async () => {
    const result = await CommandRouter.validateAndRoute('exportAuditLog', {});
    expect(result.status).toBe('PENDING_CONFIRMATION');
    expect(result.needsConfirmation).toBe(true);
  });

  it('should allow UI-only commands like showCapabilities and closeFlyout', async () => {
    let result = await CommandRouter.validateAndRoute('showCapabilities', {});
    expect(result.status).toBe('EXECUTED');
    
    result = await CommandRouter.validateAndRoute('closeFlyout', {});
    expect(result.status).toBe('EXECUTED');
  });
});
