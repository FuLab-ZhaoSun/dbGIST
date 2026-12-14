// Mount the six applications and API under a common origin.
const config = {
  apiBaseUrl: '/api',
  shinyUrls: Object.fromEntries(
    ['genomics','transcriptomics','proteomics','posttranslational','singlecell','noncoding'].map(
      name => [name, {ai: '/' + name + '/', noAi: '/' + name + '/?mode=basic'}]
    )
  )
};
export default config;
