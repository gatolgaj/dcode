export default function Logo({ width = 100, height = 100 }: { width?: number; height?: number }) {
	return (
		<svg
			id="D_Code_Branding"
			xmlns="http://www.w3.org/2000/svg"
			version="1.1"
			viewBox="0 0 230 60"
			className="mb-4 mt-4"
			width={width}
			height={height}>
			{/* D Letter */}
			<path
				fill="var(--vscode-descriptionForeground)"
				d="M10,10 L10,50 L30,50 C40,50 48,42 48,32 L48,28 C48,18 40,10 30,10 L10,10 Z M18,18 L30,18 C35,18 40,23 40,28 L40,32 C40,37 35,42 30,42 L18,42 L18,18 Z"
			/>

			{/* Dot separator - Green accent at bottom */}
			<circle fill="#22c55e" cx="58" cy="45" r="3" />

			{/* Code text */}
			<g fill="var(--vscode-descriptionForeground)">
				{/* C - Fixed size to match other letters */}
				<path d="M80,10 C90,10 95,15 95,20 L95,22 L87,22 C87,18 85,15 80,15 C75,15 73,18 73,22 L73,38 C73,42 75,45 80,45 C85,45 87,42 87,38 L95,38 L95,40 C95,45 90,50 80,50 C70,50 65,45 65,40 L65,20 C65,15 70,10 80,10 Z" />

				{/* O */}
				<path d="M120,10 C130,10 135,15 135,20 L135,40 C135,45 130,50 120,50 C110,50 105,45 105,40 L105,20 C105,15 110,10 120,10 Z M120,15 C115,15 110,17 110,20 L110,40 C110,43 115,45 120,45 C125,45 130,43 130,40 L130,20 C130,17 125,15 120,15 Z" />

				{/* D */}
				<path d="M145,10 L145,50 L160,50 C170,50 175,45 175,40 L175,20 C175,15 170,10 160,10 L145,10 Z M150,15 L160,15 C165,15 170,17 170,20 L170,40 C170,43 165,45 160,45 L150,45 L150,15 Z" />

				{/* E */}
				<path d="M185,10 L185,50 L215,50 L215,45 L190,45 L190,32 L210,32 L210,27 L190,27 L190,15 L215,15 L215,10 L185,10 Z" />
			</g>

			{/* Subtle accent line under the logo */}
			<rect fill="var(--vscode-descriptionForeground)" opacity="0.3" x="10" y="55" width="205" height="1" />
		</svg>
	)
}
