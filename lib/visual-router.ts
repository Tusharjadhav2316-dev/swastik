import { useVisualStore, VisualType } from "@/store/useVisualStore";

export const TOOL_VISUAL_MAP: Record<string, VisualType> = {
  get_news: VisualType.NEWS_CARDS,
  fetch_world_intelligence: VisualType.GLOBE_PINS,
  get_market_data: VisualType.MARKET_CHART,
  get_weather: VisualType.WEATHER_CARD,
  get_location: VisualType.MAP_VIEW,
  run_scenario: VisualType.GLOBE_SCENARIO,
  get_dsa_problem: VisualType.DSA_PROBLEM,
  explain_code: VisualType.CODE_PANEL,
  debug_code: VisualType.CODE_DIFF,
  open_app: VisualType.APP_LAUNCH,
  send_message: VisualType.MSG_COMPOSE,
  set_reminder: VisualType.NONE,
  play_music: VisualType.INLINE_PLAYER,
};

export function routeVisual(toolName: string, data: any): void {
  const type = TOOL_VISUAL_MAP[toolName];
  if (type && type !== VisualType.NONE) {
    useVisualStore.getState().setVisual(type, data);
  }
}

