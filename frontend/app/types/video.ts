export interface Paging {
	next: string;
	previous: string | null;
	first: string;
	last: string;
}

export interface Portfolio {
	uri: string;
	name: string;
	description: string;
	modified_time: string;
}

export interface Embed {
	html: string;
}

export interface Size {
	width: number;
	height: number;
	link: string;
	link_with_play_button: string;
}

export interface Pictures {
	sizes: Size[];
}

export interface Stats {
	plays: number;
}

export interface Video {
	uri: string;
	name: string;
	description: string;
	duration: number;
	embed: Embed;
	modified_time: string;
	pictures: Pictures;
	stats: Stats;
}

export interface Videos {
	total: number;
	page: number;
	paging: Paging;
	data: Video[];
}

export interface VideoPage {
	portfolio: Portfolio;
	videos: Videos;
}
