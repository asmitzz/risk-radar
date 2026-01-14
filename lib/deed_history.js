/**
 * Deed history lookup table
 * Maps addresses to their corresponding PDF document filenames
 * This allows for faster lookups without scanning the file system
 */
const deedHistory = [
  {
    address: "1875 Stagecoach Ln Muscatine IA 52761-9494",
    document_path: "Transaction_History-1875_Stagecoach_Ln_Muscatine_IA_52761-9494.pdf"
  },
  {
    address: "4426 N 34th Dr Phoenix AZ 85017-3816",
    document_path: "Transaction_History-4426_N_34th_Dr_Phoenix_AZ_85017-3816.pdf"
  },
  {
    address: "4661 Hitching Post Ct Davenport IA 52806-3624",
    document_path: "Transaction_History-4661_Hitching_Post_Ct_Davenport_IA_52806-3624.pdf"
  }
];

module.exports = deedHistory;
