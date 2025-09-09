const API_BASE_URL = __DEV__
  ? "http://localhost:8000"
  : "https://your-backend-url.com";

export type Credentials = { username: string; password: string };
export type Tokens = { access: string; refresh: string };
export type AccountUser = {
  id: number;
  username: string;
  email: string | null;
};

async function jsonFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `${res.status}`);
  }
  return res.json();
}

const AuthService = {
  async signup(
    username: string,
    password: string,
    email?: string
  ): Promise<{ user: AccountUser } & Partial<Tokens>> {
    return jsonFetch(`${API_BASE_URL}/auth/signup/`, {
      method: "POST",
      body: JSON.stringify({ username, password, email }),
    });
  },
  async login({ username, password }: Credentials): Promise<Tokens> {
    // Using DRF SimpleJWT default endpoint
    return jsonFetch(`${API_BASE_URL}/auth/jwt/token/`, {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },
  async me(accessToken: string): Promise<AccountUser> {
    return jsonFetch(`${API_BASE_URL}/api/user/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },
  async deleteAccount(accessToken: string): Promise<void> {
    await jsonFetch(`${API_BASE_URL}/auth/delete-account/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },
};

export default AuthService;
