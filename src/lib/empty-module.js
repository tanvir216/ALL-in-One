// empty-module.js — stub used by the webpack config to replace Node-only
// `node:fs` / `node:https` dynamic imports inside pptxgenjs. Those imports
// only run on pptxgenjs's Node code path (writing a file to disk); the
// browser code path (Blob output) never touches them.
export default {}
