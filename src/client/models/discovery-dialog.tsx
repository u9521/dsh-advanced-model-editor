import { useEffect, useRef, useState } from 'react'
import { SETTINGS_NS } from '../constants.ts'
import { disclosedModalities } from '../state.ts'
import type { DiscoveredModel, ModelApi } from '../types.ts'
import { useI18n } from '../i18n.tsx'
import {
  Badge,
  Banner,
  Button,
  Checkbox,
  ListShell,
  Modal,
  SearchInput,
  SkeletonList,
} from '../ui/index.ts'
import { formatCapacity, responseMessage, valueOf } from '../utils.ts'

export interface DiscoveryProbe {
  clientApi: Pick<ModelApi, 'llm'>
  settingsNs?: string
  provider?: string
  baseURL?: string
  api?: string
  apiKey?: string
}

export interface ModelDiscoveryDialogProps {
  open?: boolean
  probe: DiscoveryProbe
  existing: Set<string>
  onApply: (models: DiscoveredModel[]) => void
  onClose: () => void
}

export function ModelDiscoveryDialog({
  open = true,
  probe,
  existing,
  onApply,
  onClose,
}: ModelDiscoveryDialogProps) {
  const { t } = useI18n()
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [candidates, setCandidates] = useState<DiscoveredModel[]>([])
  const [picked, setPicked] = useState<Set<string>>(() => new Set())
  const [query, setQuery] = useState('')
  const [failure, setFailure] = useState('')
  const searchRef = useRef<HTMLInputElement | null>(null)

  const settingsNs = probe.settingsNs ?? SETTINGS_NS
  const { provider, baseURL, api, apiKey } = probe

  useEffect(() => {
    if (!open) return
    let active = true
    setStatus('loading')
    setFailure('')
    setQuery('')
    setPicked(new Set())
    const load = async () => {
      try {
        const models = valueOf(
          await probe.clientApi.llm.discoverModels({
            settingsNs,
            ...(provider ? { provider } : {}),
            ...(baseURL ? { baseURL } : {}),
            ...(api ? { api } : {}),
            ...(apiKey ? { apiKey } : {}),
          }),
        )
        if (active) {
          setCandidates(Array.isArray(models) ? models : [])
          setStatus('ready')
        }
      } catch (error) {
        if (active) {
          setFailure(responseMessage(error))
          setStatus('error')
        }
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [open, probe.clientApi, settingsNs, provider, baseURL, api, apiKey])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      event.preventDefault()
      searchRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const needle = query.trim().toLowerCase()
  const filtered = candidates.filter(
    (candidate) =>
      !needle ||
      String(candidate.id).toLowerCase().includes(needle) ||
      String(candidate.name ?? '')
        .toLowerCase()
        .includes(needle),
  )
  const selectable = filtered.filter(
    (candidate) => !existing.has(candidate.id ?? ''),
  )
  const selectedCount = selectable.filter((candidate) =>
    picked.has(candidate.id ?? ''),
  ).length
  const allSelected =
    selectable.length > 0 && selectedCount === selectable.length
  const someSelected = selectedCount > 0

  const toggleAll = (checked: boolean) =>
    setPicked((current) => {
      const next = new Set(current)
      for (const candidate of selectable) {
        if (checked) next.add(candidate.id)
        else next.delete(candidate.id)
      }
      return next
    })

  const toggleOne = (id: string) =>
    setPicked((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const selected = candidates.filter(
    (candidate) => !existing.has(candidate.id) && picked.has(candidate.id),
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={t('models.discovery.title')}
      closeLabel={t('models.discovery.close')}
      description={
        existing.size > 0
          ? t('discoverOverwrite', { count: existing.size })
          : t('models.discovery.description')
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('models.discovery.cancel')}
          </Button>
          <Button
            variant="primary"
            disabled={selected.length === 0}
            onClick={() => onApply(selected)}
          >
            {selected.length > 0
              ? t('models.discovery.confirm', { count: selected.length })
              : t('models.discovery.pickRequired')}
          </Button>
        </>
      }
    >
      {status === 'loading' ? (
        <SkeletonList rows={4} ariaLabel={t('models.discovery.loading')} />
      ) : null}
      {status === 'error' ? <Banner variant="error" title={failure} /> : null}
      {status === 'ready' ? (
        <>
          <SearchInput
            ref={searchRef}
            value={query}
            onChange={setQuery}
            placeholder={t('models.discovery.searchPlaceholder')}
            aria-label={t('models.discovery.searchLabel')}
            clearLabel={t('close')}
          />
          <div className="dsh-ma-discovery-bar">
            <label className="dsh-ma-check-chip">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected && !allSelected}
                disabled={selectable.length === 0}
                ariaLabel={t('models.discovery.selectFiltered')}
                onChange={toggleAll}
              />
              <span>{t('models.discovery.selectFiltered')}</span>
            </label>
            <span className="dsh-ma-model-summary">
              {t('models.discovery.confirm', { count: selected.length })}
            </span>
          </div>
          <ListShell>
            {filtered.map((candidate) => {
              const id = candidate.id
              const exists = existing.has(id)
              const modalities = disclosedModalities(candidate)
              const facts = [
                typeof candidate.contextWindow === 'number'
                  ? t('models.discovery.contextWindow', {
                      value: formatCapacity(candidate.contextWindow),
                    })
                  : null,
                typeof candidate.maxTokens === 'number'
                  ? t('models.discovery.maxTokens', {
                      value: formatCapacity(candidate.maxTokens),
                    })
                  : null,
                modalities.length > 0
                  ? t('models.discovery.inputModalities', {
                      value: modalities
                        .map((item) => t('controls.modality.' + item))
                        .join(', '),
                    })
                  : null,
              ]
                .filter(Boolean)
                .join(' · ')
              return (
                <div
                  key={id}
                  className={
                    'dsh-ma-discovery-row' +
                    (exists ? ' dsh-ma-discovery-row--disabled' : '')
                  }
                >
                  <label className="dsh-ma-row" style={{ flex: 1 }}>
                    <Checkbox
                      checked={picked.has(id)}
                      disabled={exists}
                      ariaLabel={id}
                      onChange={() => toggleOne(id)}
                    />
                    <span className="dsh-ma-discovery-text">
                      <span className="dsh-ma-discovery-name">
                        {candidate.name ? candidate.name + ' (' + id + ')' : id}
                      </span>
                      {facts ? (
                        <span className="dsh-ma-discovery-facts">{facts}</span>
                      ) : null}
                    </span>
                  </label>
                  {exists ? (
                    <Badge variant="outline">
                      {t('models.discovery.existing')}
                    </Badge>
                  ) : null}
                </div>
              )
            })}
          </ListShell>
        </>
      ) : null}
    </Modal>
  )
}
