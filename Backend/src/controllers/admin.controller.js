import {
  getAdminProfile,
  getHolidayPackageForAdmin,
  listHolidayPackagesForAdmin,
  updateHolidayPackageRates,
} from "../services/admin.service.js";

export const readAdminProfile = async (req, res, next) => {
  try {
    const profile = await getAdminProfile(req.user.uid);
    return res.status(200).json({ success: true, user: profile });
  } catch (error) {
    next(error);
  }
};

export const readHolidayPackages = async (_req, res, next) => {
  try {
    const packages = await listHolidayPackagesForAdmin();
    return res.status(200).json({ success: true, packages });
  } catch (error) {
    next(error);
  }
};

export const readHolidayPackage = async (req, res, next) => {
  try {
    const pkg = await getHolidayPackageForAdmin(req.params.state, req.params.packageId);
    if (!pkg) {
      return res.status(404).json({ success: false, message: "Holiday package not found" });
    }
    return res.status(200).json({ success: true, package: pkg });
  } catch (error) {
    next(error);
  }
};

export const patchHolidayPackageRates = async (req, res, next) => {
  try {
    const pkg = await updateHolidayPackageRates(
      req.params.state,
      req.params.packageId,
      req.body?.rates
    );

    return res.status(200).json({
      success: true,
      message: "Vehicle rates updated successfully",
      package: pkg,
    });
  } catch (error) {
    next(error);
  }
};
