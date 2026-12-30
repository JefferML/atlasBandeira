declare namespace Cloudflare {
  interface Env extends globalThis.Env {
    MIGRACOES: import("cloudflare:test").D1Migration[];
  }
}
interface Env {
  MIGRACOES?: import("cloudflare:test").D1Migration[];
}
