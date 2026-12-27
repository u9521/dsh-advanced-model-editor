/** Supplementary view-layer styles composed with the shared UI kit CSS. */
export const VIEW_CSS = `
.dsh-ma-provider-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.dsh-ma-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.dsh-ma-group-title {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-group-hint {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-subpanel {
  min-width: 0;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-base);
  overflow: hidden;
}

.dsh-ma-subpanel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-ma-subpanel-title {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-subpanel-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l3);
  min-width: 0;
}

.dsh-ma-kv-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-kv-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto;
  align-items: center;
  gap: 8px;
}

.dsh-ma-checks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.dsh-ma-check-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out), border-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-check-chip:has(input:checked) {
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent);
}

.dsh-ma-check-chip:has(input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (hover: hover) {
  .dsh-ma-check-chip:hover:not(:has(input:disabled)) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-ma-budgets {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px 12px;
}

.dsh-ma-model-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: 8px;
}

.dsh-ma-model-summary {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}

.dsh-ma-model-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.dsh-ma-model-key {
  margin-bottom: 4px;
}

.dsh-ma-discovery-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}

.dsh-ma-discovery-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  cursor: pointer;
}

.dsh-ma-discovery-row--disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (hover: hover) {
  .dsh-ma-discovery-row:hover:not(.dsh-ma-discovery-row--disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-ma-discovery-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 0;
}

.dsh-ma-discovery-name {
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}

.dsh-ma-discovery-facts {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}

.dsh-ma-list-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

@container (max-width: 560px) {
  .dsh-ma-kv-row {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .dsh-ma-kv-row > :nth-child(2) {
    grid-column: 1 / -1;
    grid-row: 2;
  }
  .dsh-ma-kv-row > :nth-child(3) {
    grid-column: 2;
    grid-row: 1;
  }
  .dsh-ma-budgets {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
`
