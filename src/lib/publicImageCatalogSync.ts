import { splitModelList } from '../providers/profileConfig'
import { useStore } from '../store/state'
import { getPresetConfig, updatePresetProfileModels } from './presetRegistry'
import { buildCatalogModelLists, loadPublicImageCatalog, type PublicImageModel } from './publicImageCatalog'
import { applyPublicImageCatalogStatus, type PublicImageCatalogStatus } from './publicImageCatalogStatus'
import { isPublicImageCatalogEnabled } from './xhcyWebBuild'

export function applyPublicImageCatalog(models: PublicImageModel[]) {
  const preset = getPresetConfig()
  if (!preset) return
  const lists = buildCatalogModelLists(preset.profiles, models)
  updatePresetProfileModels(lists)
  const state = useStore.getState()
  state.setSettings({
    profiles: state.settings.profiles.map((profile) => {
      if (!Object.prototype.hasOwnProperty.call(lists, profile.id)) return profile
      const model = lists[profile.id]
      const ids = splitModelList(model)
      const selectedModel = profile.selectedModel && ids.includes(profile.selectedModel) ? profile.selectedModel : undefined
      return { ...profile, model, selectedModel }
    }),
  })
}

export async function syncPublicImageCatalog() {
  if (!isPublicImageCatalogEnabled()) return
  const baseUrl = getPresetConfig()?.profiles.find((profile) => profile.baseUrl.trim())?.baseUrl ?? ''
  applyPublicImageCatalogStatus({ phase: 'loading', error: '' })
  const loaded = await loadPublicImageCatalog(baseUrl)
  applyPublicImageCatalog(loaded.models)
  const phase: PublicImageCatalogStatus['phase'] = loaded.error ? (loaded.stale ? 'stale' : 'error') : 'ready'
  applyPublicImageCatalogStatus({ phase, error: loaded.error })
}
