import type { VocabList } from "../domain/vocab";

export type ListStoreBackend = {
  list(): Promise<VocabList[]>;
  get(id: string): Promise<VocabList | null>;
  create(id: string): Promise<VocabList>;
  patch(id: string, patch: Partial<VocabList>): Promise<VocabList | null>;
  delete(id: string): Promise<boolean>;
};
