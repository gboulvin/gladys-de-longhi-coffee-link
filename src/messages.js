// Texts shown by the code, in the four languages of the manifest.

export const MESSAGES = {
  noCredentials: {
    en: "Fill in your De'Longhi account in the configuration first.",
    fr: "Renseignez d'abord votre compte De'Longhi dans la configuration.",
    de: "Tragen Sie zuerst Ihr De'Longhi-Konto in der Konfiguration ein.",
    es: "Rellene primero su cuenta De'Longhi en la configuración.",
  },
  authFailed: {
    en: "The De'Longhi cloud refused the credentials.",
    fr: "Le cloud De'Longhi a refusé les identifiants.",
    de: "Die De'Longhi-Cloud hat die Zugangsdaten abgelehnt.",
    es: "La nube De'Longhi rechazó las credenciales.",
  },
  unreachable: {
    en: "The De'Longhi cloud could not be reached.",
    fr: "Le cloud De'Longhi est injoignable.",
    de: "Die De'Longhi-Cloud ist nicht erreichbar.",
    es: "No se pudo contactar con la nube De'Longhi.",
  },
  initFailed: {
    en: 'Initialization failed, check the integration logs.',
    fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
    de: 'Die Initialisierung ist fehlgeschlagen, prüfen Sie die Logs der Integration.',
    es: 'La inicialización falló, revise los registros de la integración.',
  },
};

/** Multi-language message for a cloud failure. */
export function messageForError(err) {
  return err?.code === 'auth' ? MESSAGES.authFailed : MESSAGES.unreachable;
}

/** Message "N machine(s) found". */
export function machinesFound(count) {
  return {
    en: `${count} machine(s) found.`,
    fr: `${count} machine(s) trouvée(s).`,
    de: `${count} Maschine(n) gefunden.`,
    es: `${count} máquina(s) encontrada(s).`,
  };
}
