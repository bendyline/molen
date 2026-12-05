/**
 * Content libraries without the rest of the kernel (and without `ses`): build a type library from
 * loaded molen/types@1 documents or a type catalog read as needed, and compare content identities. Packages that hold or read
 * content import this subpath so their bundles never pull the SES script host.
 */
export { CONTENT_KEY, contentDrift, keyframeContent } from './content';
export {
  type BuildTypeCatalogOptions,
  type BuiltTypeCatalog,
  buildTypeCatalog,
  createLazyTypeLibrary,
  type LazyTypeLibraryOptions,
  TYPE_CATALOG_FORMAT,
  type TypeCatalogDoc,
  type TypeCatalogEntry,
} from './type-catalog';
export {
  createTypeLibrary,
  type TypeChecks,
  type TypeLibrary,
  type TypeLibraryOptions,
} from './type-library';
