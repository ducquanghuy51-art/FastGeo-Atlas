export type ApiScope = 'public' | 'internal';

export interface ModuleDependency {
  name: string;
  purpose: string;
}

export interface ApiDependency {
  name: string;
  targetId?: string;
  note: string;
}

export interface ApiParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface JsApiItem {
  id: string;
  groupId: string;
  name: string;
  title: string;
  kind: 'function' | 'class' | 'const' | 'type' | 'driver';
  subpath: string;
  summary: string;
  definition: string;
  modules: ModuleDependency[];
  relatedApis: ApiDependency[];
  syntax: {
    signature: string;
    parameters: ApiParameter[];
    returnType?: string;
  };
  exampleCode: string;
  exampleCaption?: string;
}

export interface JsGroup {
  id: string;
  name: string;
  description: string;
  items: JsApiItem[];
}

export interface JsMajorGroup {
  id: string;
  scope: ApiScope;
  name: string;
  description: string;
  groups: JsGroup[];
}

export interface JsLibrary {
  id: string;
  name: string;
  packageName: string;
  version: string;
  description: string;
  majorGroups: JsMajorGroup[];
  itemCount?: number;
  groupCount?: number;
}
