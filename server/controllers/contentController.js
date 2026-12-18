const SiteContent = require('../models/SiteContent');
const { asyncHandler } = require('../middleware/validateMiddleware');

exports.getSiteContent = asyncHandler(async (req, res) => {
  let content = await SiteContent.findOne({ key: 'maison_cms' });
  if (!content) {
    content = await SiteContent.create({ key: 'maison_cms' });
  }
  res.json({ success: true, content });
});

exports.updateSiteContent = asyncHandler(async (req, res) => {
  let content = await SiteContent.findOne({ key: 'maison_cms' });
  if (!content) {
    content = new SiteContent({ key: 'maison_cms' });
  }

  Object.assign(content, req.body);
  await content.save();
  res.json({ success: true, content });
});
