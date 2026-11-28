
export default function handler(req, res) {
  return res.status(200).json({
    success: true,
    service: "API : OK ( mmsp ဝင်လုပ်တာလား )",
    status: "online"
  });
}
