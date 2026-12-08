export type BackendApiConfig = {
  baseUrl: string;
  apiKey: string;
};

export type FactionRecord = {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
  created_at?: string;
};

export type TaskRecord = {
  id: string;
  faction_id: number;
  faction_name?: string;
  title: string;
  description: string;
  difficulty_level: number;
  estimated_minutes: number | null;
  is_active: boolean;
  created_at?: string;
};

export type FetchLike = typeof fetch;

export function loadConfigFromEnv(
  env: Record<string, string | undefined> = process.env,
): BackendApiConfig {
  const rawBaseUrl = env.FACTION_API_BASE_URL?.trim() || "http://127.0.0.1:3000";
  const baseUrl = rawBaseUrl.replace(/\/+$/, "");
  const apiKey = env.FACTION_MCP_API_KEY?.trim() || "";
  return { baseUrl, apiKey };
}

export class FactionsApiClient {
  private readonly config: BackendApiConfig;
  private readonly fetchFn: FetchLike;

  constructor(config: BackendApiConfig, fetchFn: FetchLike = globalThis.fetch) {
    this.config = config;
    this.fetchFn = fetchFn;
  }

  private async requestJson<T>(
    path: string,
    options: { method?: string; body?: unknown; requireAuth?: boolean } = {},
  ): Promise<T> {
    const { method = "GET", body, requireAuth = true } = options;

    if (requireAuth && !this.config.apiKey) {
      throw new Error(
        "Manjka okoljska spremenljivka FACTION_MCP_API_KEY za avtentikacijo na backend.",
      );
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (requireAuth) {
      headers.Authorization = `Bearer ${this.config.apiKey}`;
    }
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const response = await this.fetchFn(`${this.config.baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await response.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = { raw: text };
    }

    if (!response.ok) {
      const errorMessage =
        parsed &&
        typeof parsed === "object" &&
        "error" in parsed &&
        typeof (parsed as { error?: unknown }).error === "string"
          ? (parsed as { error: string }).error
          : `HTTP ${response.status}`;
      throw new Error(`Napaka backenda (${response.status}): ${errorMessage}`);
    }

    return parsed as T;
  }

  checkHealth() {
    return this.requestJson<{ status: string; app: string }>("/api/health", {
      requireAuth: false,
    });
  }

  listFactions(includeInactive = false) {
    const query = includeInactive ? "?includeInactive=true" : "";
    return this.requestJson<{ factions: FactionRecord[] }>(
      `/api/mcp/factions${query}`,
    );
  }

  listTasks(filters: {
    factionId?: number;
    difficulty?: number;
    includeInactive?: boolean;
    limit?: number;
  } = {}) {
    const search = new URLSearchParams();
    if (filters.factionId !== undefined) {
      search.set("factionId", String(filters.factionId));
    }
    if (filters.difficulty !== undefined) {
      search.set("difficulty", String(filters.difficulty));
    }
    if (filters.includeInactive) {
      search.set("includeInactive", "true");
    }
    if (filters.limit !== undefined) {
      search.set("limit", String(filters.limit));
    }
    const qs = search.toString();
    return this.requestJson<{ count: number; tasks: TaskRecord[] }>(
      `/api/mcp/tasks${qs ? `?${qs}` : ""}`,
    );
  }

  createTask(input: {
    factionId: number;
    title: string;
    description: string;
    difficultyLevel: number;
    estimatedMinutes?: number | null;
    isActive?: boolean;
  }) {
    return this.requestJson<{ task: TaskRecord }>("/api/mcp/tasks", {
      method: "POST",
      body: input,
    });
  }

  setTaskActive(input: { taskId: string; isActive: boolean }) {
    return this.requestJson<{ task: TaskRecord }>("/api/mcp/tasks", {
      method: "PATCH",
      body: input,
    });
  }
}
