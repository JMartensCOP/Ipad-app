// Determine API URL dynamically based on where the frontend is accessed from
function getApiUrl(): string {
  // If NEXT_PUBLIC_API_URL is set, use it (for build-time configuration)
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  
  // In browser, use the same host/port as the frontend but with API port
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const protocol = window.location.protocol;
    // Use port 3001 for API (or same port if running on different port)
    return `${protocol}//${host}:3001`;
  }
  
  // Fallback for server-side rendering
  return 'http://localhost:3001';
}

export const API_URL = getApiUrl();

