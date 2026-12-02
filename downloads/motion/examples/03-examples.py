# Numerical tutorial examples. Requires numpy, torch, matplotlib.
# Formula/interface checks and analysis of saved motion outputs.
# Pretrained inference is documented separately in model-run/.

# %% ch03-forward-noise
import numpy as np
import matplotlib.pyplot as plt

# 1. 1000-step linear DDPM schedule: epsilon-to-x0 error amplification factor
steps = np.arange(1, 1001)
betas = np.linspace(1e-4, 0.02, 1000)
alpha_bar = np.cumprod(1.0 - betas)
amp_factor = np.sqrt((1.0 - alpha_bar) / alpha_bar)

for k in (100, 500, 900):
    print(f"step={k:3d}: alpha_bar={alpha_bar[k-1]:.5f}, x0_error_amplification={amp_factor[k-1]:.2f}x")

# 2. Multimodal gait cross-section on valid kinematic arc (radius R = 1.0)
rng = np.random.default_rng(42)
angles_left = rng.normal(0.95, 0.12, 120)
angles_right = rng.normal(-0.95, 0.12, 120)
modes = np.vstack([
    np.column_stack([np.cos(angles_left), np.sin(angles_left)]),
    np.column_stack([np.cos(angles_right), np.sin(angles_right)]),
])
mse_mean = modes.mean(axis=0)  # Deterministic MSE regression collapses off the arc

x_uncond = np.array([0.35, 0.0])
x_cond = np.array([np.cos(0.95), np.sin(0.95)]) * 0.82  # Slightly conservative w=1 estimate
weights = [0.0, 1.0, 1.35, 2.8]
guided_pts = {w: x_uncond + w * (x_cond - x_uncond) for w in weights}
print(f"MSE collapse norm={np.linalg.norm(mse_mean):.3f}, manifold_deviation={abs(np.linalg.norm(mse_mean)-1.0):.3f}")
for w, pt in guided_pts.items():
    manifold_dev = abs(np.linalg.norm(pt) - 1.0)
    print(f"CFG w={w:.2f}: norm={np.linalg.norm(pt):.3f}, manifold_deviation={manifold_dev:.3f}")

fig, axes = plt.subplots(1, 2, figsize=(9.8, 3.3))
axes[0].semilogy(steps, amp_factor, color="#226487", linewidth=2.0)
axes[0].axhline(1.0, color="#666666", linestyle="--", linewidth=1.0, label="1x neutral bound")
axes[0].scatter([100, 500, 900], amp_factor[[99, 499, 899]], color="#b84a39", zorder=4)
axes[0].set(title="SNR Error Amplification ($\\epsilon \\to x_0$)", xlabel="Diffusion step $k$", ylabel="Amplification $\\sqrt{(1-\\bar{\\alpha}_k)/\\bar{\\alpha}_k}$")
axes[0].legend(loc="upper left", fontsize=8.5)
axes[0].grid(alpha=0.22)

arc = np.linspace(-np.pi * 0.55, np.pi * 0.55, 200)
axes[1].plot(np.cos(arc), np.sin(arc), color="#2a7f62", linewidth=2.2, label="Valid kinematic manifold")
axes[1].scatter(modes[:, 0], modes[:, 1], s=12, alpha=0.28, color="#2a7f62", label="Multimodal GT gaits")
axes[1].scatter(*mse_mean, marker="X", s=95, color="#b84a39", zorder=5, label="MSE mean collapse")
traj = np.array([guided_pts[w] for w in weights])
axes[1].plot(traj[:, 0], traj[:, 1], "o--", color="#226487", linewidth=1.6, label="CFG extrapolation path")
offsets = {0.0: (-12, -13), 1.0: (-36, 4), 1.35: (6, -3), 2.8: (-34, -12)}
for w, pt in guided_pts.items():
    axes[1].annotate(f"w={w:g}", (pt[0], pt[1]), xytext=offsets[w], textcoords="offset points", fontsize=8.2)
axes[1].set_aspect("equal", adjustable="box")
axes[1].set_xlim(-0.35, 1.85)
axes[1].set_ylim(-1.18, 1.95)
axes[1].set(title="MSE Collapse vs. CFG Extrapolation", xlabel="Stride phase X", ylabel="Lateral phase Y")
axes[1].legend(loc="lower right", fontsize=7.6)
axes[1].grid(alpha=0.22)
fig.tight_layout()
plt.show()

# %% ch03-residual-quantization
import numpy as np
import matplotlib.pyplot as plt

# 4s (80 frames @ 20fps) foot elevation & scaled velocity in a codebook covering [-4cm, +16cm]
# Stance intervals ([0..19], [40..59]) require exact y = 0.0 cm ground contact
t = np.arange(80) / 20.0
height = np.zeros_like(t)
for start in (20, 60):
    phase = np.linspace(0.0, np.pi, 20)
    height[start:start + 20] = 0.16 * np.sin(phase) ** 2
vel = np.gradient(height, 1.0 / 20.0)
signal = np.column_stack([height, vel * 0.15])
stance_mask = (height < 1e-6)

# Global codebook domain spans [-0.04, 0.16] m (accounting for crouch/uneven-contact range)
gx1 = np.linspace(-0.04, 0.16, 4)
gy1 = np.linspace(-0.18, 0.18, 4)
mx1, my1 = np.meshgrid(gx1, gy1, indexing="ij")
cb_single = np.column_stack([mx1.ravel(), my1.ravel()])  # 1-Stage VQ: 16 prototypes
idx_single = np.linalg.norm(signal[:, None, :] - cb_single[None, :, :], axis=-1).argmin(axis=1)
rec_single = cb_single[idx_single]

# 3-Stage RVQ: 3 stages x 8 prototypes (4 height x 2 velocity levels, shrunk by 0.35 per stage)
residual = signal.copy()
rec_rvq = np.zeros_like(signal)
stage_rmse, stage_stance_err = [], []
h_span, v_span = 0.10, 0.18
for stage in range(1, 4):
    center_h = 0.06 if stage == 1 else 0.0
    gx = center_h + np.linspace(-h_span, h_span, 4)
    gy = np.linspace(-v_span, v_span, 2)
    mx, my = np.meshgrid(gx, gy, indexing="ij")
    cb = np.column_stack([mx.ravel(), my.ravel()])
    ids = np.linalg.norm(residual[:, None, :] - cb[None, :, :], axis=-1).argmin(axis=1)
    chosen = cb[ids]
    rec_rvq += chosen
    residual -= chosen
    h_span *= 0.32
    v_span *= 0.45
    stage_rmse.append(np.sqrt(np.mean((signal[:, 0] - rec_rvq[:, 0]) ** 2)) * 100)
    stage_stance_err.append(np.max(np.abs(rec_rvq[stance_mask, 0])) * 100)

single_rmse = np.sqrt(np.mean((signal[:, 0] - rec_single[:, 0]) ** 2)) * 100
single_stance = np.max(np.abs(rec_single[stance_mask, 0])) * 100
print(f"1-Stage VQ (16 codes):   overall_RMSE={single_rmse:.2f} cm, stance_float_error={single_stance:.2f} cm")
for s in range(3):
    print(f"RVQ Stage {s+1} ({(s+1)*8:2d} codes): overall_RMSE={stage_rmse[s]:.2f} cm, stance_float_error={stage_stance_err[s]:.2f} cm")

fig, axes = plt.subplots(1, 2, figsize=(9.8, 3.2))
axes[0].axhline(0.0, color="#888888", linewidth=0.9, linestyle="-")
axes[0].plot(t, signal[:, 0] * 100, color="#1f2d3a", linewidth=2.0, label="Ground-truth foot height")
axes[0].plot(t, rec_single[:, 0] * 100, "--", color="#b84a39", linewidth=1.6, label="1-Stage VQ (V=16)")
axes[0].plot(t, rec_rvq[:, 0] * 100, ":", color="#2a7f62", linewidth=2.3, label="3-Stage RVQ (3x8)")
axes[0].set(title="Foot Trajectory Reconstruction", xlabel="Time (s)", ylabel="Ankle elevation (cm)")
axes[0].legend(loc="upper right", fontsize=8)
axes[0].grid(alpha=0.22)

labels = ["1-Stage\nVQ (16)", "RVQ\nL=1 (8)", "RVQ\nL=2 (16)", "RVQ\nL=3 (24)"]
overall_vals = [single_rmse] + stage_rmse
stance_vals = [single_stance] + stage_stance_err
x_pos = np.arange(len(labels))
axes[1].bar(x_pos - 0.17, overall_vals, width=0.34, color="#226487", label="Overall RMSE (cm)")
axes[1].bar(x_pos + 0.17, stance_vals, width=0.34, color="#d9822b", label="Stance contact error (cm)")
axes[1].set_xticks(x_pos, labels)
axes[1].set(title="Quantization Distortion Breakdown", ylabel="Height error (cm)")
axes[1].legend(loc="upper right", fontsize=8)
axes[1].grid(axis="y", alpha=0.22)
fig.tight_layout()
plt.show()

# %% ch03-263d-audit
import numpy as np
import matplotlib.pyplot as plt

# Load real pretrained MotionLCM-V2 generated 263D features & recovered 22-joint positions
pack = np.load("model-run/motionlcm-v2/raw-motion.npz")
feat = pack["features"][0]    # (100, 263) float32: "a person walks forward and turns left."
joints = pack["joints"][0]    # (100, 22, 3) float32, Y-up, meters, 20 fps
fps = 20.0
time_f = np.arange(len(feat)) / fps

# 1. Kinematic bone-length breathing across 21 bones in recover_from_ric output
parents = [-1, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 12, 13, 14, 16, 17, 18, 19]
bone_vecs = joints[:, 1:, :] - joints[:, parents[1:], :]
bone_lens = np.linalg.norm(bone_vecs, axis=-1)  # (100, 21)
rel_pct = (bone_lens / bone_lens.mean(axis=0, keepdims=True) - 1.0) * 100.0
peak_to_peak = (bone_lens.max(axis=0) - bone_lens.min(axis=0)) / bone_lens.mean(axis=0) * 100.0
worst_idx = int(peak_to_peak.argmax())

# 2. Foot contact branch [259:263] vs. actual horizontal world speed of Left Foot (joint 10)
l_foot_contact = feat[:-1, 260]  # Left toe/foot contact score
l_foot_speed_cms = np.linalg.norm(np.diff(joints[:, 10, [0, 2]], axis=0), axis=-1) * fps * 100.0
stance_frames = l_foot_contact > 0.5

print(f"21-bone peak-to-peak length drift: mean={peak_to_peak.mean():.2f}%, max={peak_to_peak.max():.2f}% (bone #{worst_idx+1})")
print(f"Raw contact channel range: [{feat[:, 259:263].min():.3f}, {feat[:, 259:263].max():.3f}]")
print(f"Left foot contact ratio: {stance_frames.mean()*100:.1f}% of frames")
print(f"Left foot horizontal speed during predicted stance: mean={l_foot_speed_cms[stance_frames].mean():.1f} cm/s, max={l_foot_speed_cms[stance_frames].max():.1f} cm/s")
print(f"Left foot horizontal speed during predicted swing:  mean={l_foot_speed_cms[~stance_frames].mean():.1f} cm/s")

fig, axes = plt.subplots(1, 2, figsize=(9.8, 3.3))
axes[0].fill_between(time_f, rel_pct.min(axis=1), rel_pct.max(axis=1), color="#226487", alpha=0.18, label="21-bone min/max envelope")
axes[0].plot(time_f, rel_pct[:, worst_idx], color="#b84a39", linewidth=1.8, label=f"Right foot bone (#{worst_idx+1})")
axes[0].plot(time_f, rel_pct[:, 4], color="#2a7f62", linewidth=1.5, label="Right calf bone (#5)")
axes[0].axhline(0.0, color="#666666", linestyle="--", linewidth=0.9)
axes[0].set(title="Non-Rigid Bone-Length Breathing (RIC)", xlabel="Time (s)", ylabel="Length deviation from mean (%)")
axes[0].legend(loc="lower left", fontsize=7.8)
axes[0].grid(alpha=0.22)

t_mid = time_f[:-1]
ax_r = axes[1]
ax_r.fill_between(t_mid, 0, 1, where=stance_frames, color="#2a7f62", alpha=0.16, transform=ax_r.get_xaxis_transform(), label="Predicted stance (contact > 0.5)")
ax_r.plot(t_mid, l_foot_speed_cms, color="#b84a39", linewidth=1.7, label="Actual L-foot world speed (cm/s)")
ax_r.axhline(10.0, color="#444444", linestyle=":", linewidth=1.0, label="10 cm/s skating threshold")
ax_r.set(title="Contact Prediction vs. World Foot Speed", xlabel="Time (s)", ylabel="Horizontal speed (cm/s)")
ax_r.legend(loc="upper right", fontsize=7.8)
ax_r.grid(alpha=0.22)
fig.tight_layout()
plt.show()
