export interface Scheduling {
	start: string;
	end: string;
}

export interface Conditions {
	name: string;
	values: string[];
}

export interface BodySeal {
	label: string | null;
	color: string | null;
	background: string | null;
	position: string | null;
	conditions: Conditions[] | null;
	scheduling: Scheduling | null;
	matcherUrl: string | null;
}

export type FormattedSeals = {
	active: {
		header: string[];
		body: BodySeal[];
		downloadUrl: string;
	};
	inactive: {
		header: string[];
		body: BodySeal[];
		downloadUrl: string;
	};
};
