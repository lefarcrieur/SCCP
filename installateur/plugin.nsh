; Dernière fenêtre de l'installateur : lancer SCCP et, au choix, installer le plugin Stream Deck
!macro customFinishPage
  Var TexteDeck

  Function StartApp
    ${if} ${isUpdated}
      StrCpy $1 "--updated"
    ${else}
      StrCpy $1 ""
    ${endif}
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" "$1"
  FunctionEnd

  ; Le logiciel Stream Deck ouvre le fichier et demande lui-même confirmation
  Function InstallerPlugin
    ${StdUtils.ExecShellAsUser} $0 "$INSTDIR\resources\plugin\fr.lefarcrieur.sccp.streamDeckPlugin" "open" ""
  FunctionEnd

  ; Texte de la case dans la langue de Windows
  Function TexteCasePlugin
    ${Switch} $LANGUAGE
      ${Case} 1036
        StrCpy $TexteDeck "Installer aussi le plugin Stream Deck"
        ${Break}
      ${Case} 1031
        StrCpy $TexteDeck "Auch das Stream-Deck-Plugin installieren"
        ${Break}
      ${Case} 1034
      ${Case} 3082
        StrCpy $TexteDeck "Instalar también el plugin de Stream Deck"
        ${Break}
      ${Case} 1046
        StrCpy $TexteDeck "Instalar também o plugin do Stream Deck"
        ${Break}
      ${Case} 1040
        StrCpy $TexteDeck "Installa anche il plugin Stream Deck"
        ${Break}
      ${Default}
        StrCpy $TexteDeck "Also install the Stream Deck plugin"
    ${EndSwitch}
  FunctionEnd

  !define MUI_FINISHPAGE_RUN
  !define MUI_FINISHPAGE_RUN_FUNCTION "StartApp"
  !define MUI_FINISHPAGE_SHOWREADME
  !define MUI_FINISHPAGE_SHOWREADME_TEXT "$TexteDeck"
  !define MUI_FINISHPAGE_SHOWREADME_FUNCTION InstallerPlugin
  !define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
  !define MUI_PAGE_CUSTOMFUNCTION_PRE TexteCasePlugin
  !insertmacro MUI_PAGE_FINISH
!macroend
