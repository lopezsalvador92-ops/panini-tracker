export type Sticker = {
  id: number;
  code: string;
  group: string;
  groupLabel: string;
  position: number;
};

export type Group = {
  slug: string;
  label: string;
  flag: string;
  code: string;
  color: string;
  confederation: string;
  groupName?: string;
  size: number;
};

export type CollectionState = {
  have: Set<number>;
  swap: Map<number, number>;
  updatedAt: number;
};

export type SerializedCollection = {
  v: 1;
  have: number[];
  swap: Array<[number, number]>;
  updatedAt: number;
};

export type SharedSnapshot = {
  have: Set<number>;
  swap: Map<number, number>;
  createdAt: number;
};
