import { useCallback, useState } from "react"
import { useExtensionState } from "../../../context/ExtensionStateContext"
import { validateApiConfigurationExcludingModelErrors } from "@src/utils/validate"
import { vscode } from "../../../utils/vscode"
import { Tab, TabContent } from "../../common/Tab"
import { useAppTranslation } from "../../../i18n/TranslationContext"
import { ButtonPrimary } from "../common/ButtonPrimary"
import { ButtonLink } from "../common/ButtonLink"
import ApiOptions from "../../settings/ApiOptions"
import KiloCodeAuth from "../common/KiloCodeAuth"
import { getKiloCodeBackendSignInUrl } from "../helpers"

const WelcomeView = () => {
	const {
		apiConfiguration,
		currentApiConfigName,
		setApiConfiguration,
		uriScheme,
		uiKind,
		kiloCodeWrapperProperties,
	} = useExtensionState()
	const [errorMessage, setErrorMessage] = useState<string | undefined>()
	const [manualConfig, setManualConfig] = useState(false)
	const { t } = useAppTranslation()

	const handleSubmit = useCallback(() => {
		console.log("Kilo WelcomeView handleSubmit called")
		console.log("apiConfiguration:", {
			...apiConfiguration,
			litellmApiKey: apiConfiguration?.litellmApiKey ? "[REDACTED]" : "none",
			apiProvider: apiConfiguration?.apiProvider,
			litellmBaseUrl: apiConfiguration?.litellmBaseUrl,
			litellmModelId: apiConfiguration?.litellmModelId,
		})
		console.log("currentApiConfigName:", currentApiConfigName)

		const error = apiConfiguration ? validateApiConfigurationExcludingModelErrors(apiConfiguration) : undefined
		console.log("Kilo Welcome validation error:", error)

		if (error) {
			console.log("Kilo Welcome validation failed:", error)
			setErrorMessage(error)
			return
		}

		console.log("Kilo Welcome validation passed, saving...")
		setErrorMessage(undefined)
		console.log("About to send upsertApiConfiguration from Kilo Welcome...")
		vscode.postMessage({ type: "upsertApiConfiguration", text: currentApiConfigName, apiConfiguration })
		console.log("upsertApiConfiguration sent from Kilo Welcome")
	}, [apiConfiguration, currentApiConfigName])

	const isSettingUpKiloCode =
		!apiConfiguration?.apiProvider ||
		(apiConfiguration?.apiProvider === "kilocode" && !apiConfiguration?.kilocodeToken)

	return (
		<Tab>
			<TabContent className="flex flex-col gap-5">
				{manualConfig ? (
					<>
						<ApiOptions
							fromWelcomeView
							apiConfiguration={apiConfiguration || {}}
							uriScheme={uriScheme}
							setApiConfigurationField={(field, value) => setApiConfiguration({ [field]: value })}
							errorMessage={errorMessage}
							setErrorMessage={setErrorMessage}
							hideKiloCodeButton
						/>
						{isSettingUpKiloCode ? (
							<ButtonLink
								href={getKiloCodeBackendSignInUrl(uriScheme, uiKind, kiloCodeWrapperProperties)}>
								{t("kilocode:settings.provider.login")}
							</ButtonLink>
						) : (
							<ButtonPrimary
								onClick={() => {
									console.log("Kilo Welcome Save Configuration button clicked!")
									handleSubmit()
								}}>
								{t("welcome:start")}
							</ButtonPrimary>
						)}
					</>
				) : (
					<div className="bg-vscode-sideBar-background p-4">
						<KiloCodeAuth onManualConfigClick={() => setManualConfig(true)} />
					</div>
				)}
			</TabContent>
		</Tab>
	)
}

export default WelcomeView
