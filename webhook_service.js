// webhook_service.js
// Myro Educational Platform — Secure Owner Notification & Webhook Service
// Re-exports and proxies the upgraded discord_monitoring_service engine with privacy masking & outbox.

const discordMonitoring = require('./discord_monitoring_service');

module.exports = {
  getWebhookUrl: discordMonitoring.getWebhookUrl,
  dispatchRegistrationWebhook: discordMonitoring.dispatchRegistrationWebhook,
  sendTestWebhookPing: discordMonitoring.sendTestWebhookPing,
  buildDiscordPayload: discordMonitoring.buildDiscordPayload,
  processOutbox: discordMonitoring.processOutbox,
  executeCommand: discordMonitoring.executeCommand,
  isAuthorizedOwner: discordMonitoring.isAuthorizedOwner,
  maskEmail: discordMonitoring.maskEmail,
  redactSensitiveData: discordMonitoring.redactSensitiveData,
  DiscordGatewayBot: discordMonitoring.DiscordGatewayBot
};
