declare module 'claude-code' {
  interface PluginState {
    'mod-prompt-master': { isOn: boolean }
    // The other modes the desktop mode bar reads (each mod owns and writes its own value).
    'bug-fix-mode': { isOn: boolean }
    'mod-image-inspect': { isOn: boolean }
    'luke-voice': { isOn: boolean }
  }
}
