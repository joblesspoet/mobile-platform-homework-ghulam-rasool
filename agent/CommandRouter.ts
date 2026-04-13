import * as v from 'valibot';
import { useAppStore, CommandStatus } from '../store/useAppStore';

const ALLOWLIST = ['navigate', 'applyExploreFilter', 'setPreference', 'exportAuditLog', 'showCapabilities', 'openFlyout', 'closeFlyout', 'showAlert'];
const CONFIRM_REQUIRED = ['setPreference', 'exportAuditLog'];

const Schemas = {
  navigate: v.object({
    screen: v.picklist(['home', 'explore', 'profile']),
  }),
  applyExploreFilter: v.object({
    filter: v.picklist(['all', 'newest', 'popular']),
  }),
  setPreference: v.object({
    key: v.picklist(['theme']),
    value: v.picklist(['dark', 'light']),
  }),
  exportAuditLog: v.object({}),
  showCapabilities: v.object({}),
  openFlyout: v.object({}),
  closeFlyout: v.object({}),
  showAlert: v.object({
    title: v.string(),
    message: v.string(),
  }),
};

export type ExecutionResult = {
  status: CommandStatus;
  reason?: string;
  needsConfirmation?: boolean;
};

export class CommandRouter {
  static async validateAndRoute(command: string, params: any): Promise<ExecutionResult> {
    // 1. Allowlist check
    if (!ALLOWLIST.includes(command)) {
      this.logExecution(command, params, 'FAILED', 'not_in_allowlist');
      return { status: 'FAILED', reason: 'not_in_allowlist' };
    }

    // 2. Schema validation
    const schema = Schemas[command as keyof typeof Schemas];
    const result = v.safeParse(schema, params);
    if (!result.success) {
      this.logExecution(command, params, 'FAILED', 'invalid_params');
      return { status: 'FAILED', reason: 'invalid_params' };
    }

    // 3. Confirmation check
    if (CONFIRM_REQUIRED.includes(command)) {
      this.logExecution(command, params, 'PENDING_CONFIRMATION');
      return { status: 'PENDING_CONFIRMATION', needsConfirmation: true };
    }

    return { status: 'EXECUTED' };
  }

  private static logExecution(command: string, params: any, status: CommandStatus, reason?: string) {
    useAppStore.getState().addLogEntry({
      command,
      params,
      status,
      reason,
    });
  }
}
