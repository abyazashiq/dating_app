/** Static allowlisted feedback only: never render raw provider error messages. */
export function authFeedback(error: { code?: string; status?: number }): { message: string; retryAfterSeconds: number } {
  if (error.code === "over_email_send_rate_limit") return {
    message: "Email sending is temporarily rate-limited. Repeated attempts will not help. Wait for the email quota to reset, or contact support. The provider may require longer than the retry pause shown here.",
    retryAfterSeconds: 60,
  };
  if (error.status === 429 || error.code === "over_request_rate_limit") return {
    message: "Too many attempts. Pause before trying again. No request will be retried automatically.",
    retryAfterSeconds: 60,
  };
  const messages: Record<string, string> = {
    email_address_invalid: "This email address was rejected. Check its spelling and use a real inbox; example and test email domains are not supported.",
    email_address_not_authorized: "Verification email cannot currently be sent to this address. Public email delivery needs to be configured by the operator. Please contact support.",
    weak_password: "This password does not meet the account security requirements. Try a longer unique password with uppercase and lowercase letters, a number and a symbol.",
    email_not_confirmed: "Confirm your email before signing in. Use Confirm email below to request another link.",
    invalid_credentials: "Could not sign in. Check your email and password.",
    email_provider_disabled: "Email signup is currently unavailable. Please contact support.",
    signup_disabled: "Account creation is currently unavailable. Please contact support.",
    user_already_exists: "Account creation could not be completed. If you already have an account, sign in or request a recovery link.",
    email_exists: "Account creation could not be completed. If you already have an account, sign in or request a recovery link.",
  };
  return { message: messages[error.code ?? ""] ?? "The authentication request could not be completed. Please try later or contact support.", retryAfterSeconds: 0 };
}
