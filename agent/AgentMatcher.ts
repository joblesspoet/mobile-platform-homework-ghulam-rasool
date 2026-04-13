export interface AgentCommand {
  command: string;
  params?: any;
}

const INTENT_MAP: { pattern: RegExp; command: string; getParams?: (match: RegExpMatchArray) => any }[] = [
  {
    pattern: /take me to (home|explore|profile)/i,
    command: 'navigate',
    getParams: (match) => ({ screen: match[1].toLowerCase() }),
  },
  {
    pattern: /go to (home|explore|profile)/i,
    command: 'navigate',
    getParams: (match) => ({ screen: match[1].toLowerCase() }),
  },
  {
    pattern: /open (home|explore|profile)/i,
    command: 'navigate',
    getParams: (match) => ({ screen: match[1].toLowerCase() }),
  },
  {
    pattern: /filter by (all|newest|popular)/i,
    command: 'applyExploreFilter',
    getParams: (match) => ({ filter: match[1].toLowerCase() }),
  },
  {
    pattern: /show (all|newest|popular)/i,
    command: 'applyExploreFilter',
    getParams: (match) => ({ filter: match[1].toLowerCase() }),
  },
  {
    pattern: /turn on (dark|light) mode/i,
    command: 'setPreference',
    getParams: (match) => ({ key: 'theme', value: match[1].toLowerCase() }),
  },
  {
    pattern: /switch to (dark|light) mode/i,
    command: 'setPreference',
    getParams: (match) => ({ key: 'theme', value: match[1].toLowerCase() }),
  },
  {
    pattern: /export (log|activity)/i,
    command: 'exportAuditLog',
  },
  // openFlyout / closeFlyout — required by spec
  {
    pattern: /open (agent|chat|flyout|assistant)/i,
    command: 'openFlyout',
  },
  {
    pattern: /close (agent|chat|flyout|assistant)/i,
    command: 'closeFlyout',
  },
  // showAlert — required by spec
  {
    pattern: /show alert[:\s]+(.+)/i,
    command: 'showAlert',
    getParams: (match) => ({ title: 'Alert', message: match[1].trim() }),
  },
  {
    pattern: /alert[:\s]+(.+)/i,
    command: 'showAlert',
    getParams: (match) => ({ title: 'Alert', message: match[1].trim() }),
  },
  {
    pattern: /what can you do/i,
    command: 'showCapabilities',
  },
  {
    pattern: /help/i,
    command: 'showCapabilities',
  },
];

export class AgentMatcher {
  static match(input: string): AgentCommand | null {
    for (const intent of INTENT_MAP) {
      const match = input.match(intent.pattern);
      if (match) {
        return {
          command: intent.command,
          params: intent.getParams ? intent.getParams(match) : {},
        };
      }
    }
    return null;
  }
}
