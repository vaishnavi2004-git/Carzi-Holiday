import * as agencyService from "../services/agency.service.js";

/**
 * GET /api/agency/packages?state=Maharashtra
 */
export const getAgencyPackages = async (req, res) => {
  try {
    const agencyId = req.user.uid;
    const state = req.query.state;

    if (!state) {
      return res.status(400).json({
        success: false,
        message: "State is required",
      });
    }

    const packages = await agencyService.getAgencyPackages(
      agencyId,
      state
    );

    return res.json({
      success: true,
      packages,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/**
 * PUT /api/agency/packages/:packageId
 */
export const saveAgencyPackage = async (req, res) => {
  try {
    await agencyService.saveAgencyPackage(
      req.user.uid,
      req.params.packageId,
      req.body
    );

    return res.json({
      success: true,
      message: "Package saved",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/**
 * POST /api/agency/packages/:packageId/submit
 */
export const submitAgencyPackage = async (req, res) => {
  try {
    await agencyService.submitAgencyPackage(
      req.user.uid,
      req.params.packageId
    );

    return res.json({
      success: true,
      message: "Submitted successfully",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
export const getAgencyProfile = async (req, res) => {
  try {
    const profile = await agencyService.getAgencyProfile(req.user.uid);

    return res.json({
      success: true,
      profile,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
export const getPackageCatalog = async (req, res) => {
  try {
    const catalog =
      await agencyService.getPackageCatalog(req.user.uid);

    return res.json({
      success: true,
      catalog,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};