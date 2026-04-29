import { Clock, Heart, Map, MapPin, QrCode, Search } from "lucide-react";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const LocHopsDemo: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Transitions
    const introOpacity = interpolate(frame, [0, 15, 120, 135], [0, 1, 1, 0], { extrapolateRight: "clamp" });
    const introScale = spring({ frame, fps, config: { damping: 12 } });

    const uiOpacity = interpolate(frame, [135, 150, 580, 595], [0, 1, 1, 0], { extrapolateRight: "clamp" });

    const step1Opacity = interpolate(frame, [150, 160, 240, 250], [0, 1, 1, 0], { extrapolateRight: "clamp" });
    const step2Opacity = interpolate(frame, [250, 260, 370, 380], [0, 1, 1, 0], { extrapolateRight: "clamp" });
    const step3Opacity = interpolate(frame, [380, 390, 580, 595], [0, 1, 1, 0], { extrapolateRight: "clamp" });

    const benefitsOpacity = interpolate(frame, [595, 610, 880, 895], [0, 1, 1, 0], { extrapolateRight: "clamp" });
    const benefitsY = spring({ frame: frame - 595, fps, config: { damping: 14 } });

    return (
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", fontFamily: "Inter, sans-serif" }}>

            {/* SCENE 1 : Intro */}
            <Sequence from={0} durationInFrames={150}>
                <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: introOpacity, transform: `scale(${introScale})` }}>
                    <Heart color="#008000" size={120} strokeWidth={2.5} />
                    <h1 style={{ fontSize: "100px", color: "#008000", fontWeight: "bold", marginTop: "30px", marginBottom: "10px" }}>Loc-Hops</h1>
                    <p style={{ fontSize: "40px", color: "#4B5563" }}>L'orientation intelligente pour la santé</p>
                </AbsoluteFill>
            </Sequence>

            {/* SCENE 2 : Simulation Parcours */}
            <Sequence from={135} durationInFrames={460}>
                <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "#F3F4F6", opacity: uiOpacity }}>
                    {/* Cadre du Kiosque */}
                    <div style={{ width: "1200px", height: "800px", backgroundColor: "#FFFFFF", borderRadius: "40px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)", overflow: "hidden", display: "flex", flexDirection: "column" }}>

                        {/* Header */}
                        <div style={{ height: "100px", backgroundColor: "#008000", display: "flex", alignItems: "center", padding: "0 40px" }}>
                            <Heart color="white" size={40} />
                            <span style={{ color: "white", fontSize: "32px", fontWeight: "bold", marginLeft: "20px" }}>Loc-Hops</span>
                        </div>

                        {/* Étape 1 : Langue */}
                        <AbsoluteFill style={{ top: "100px", opacity: step1Opacity, padding: "60px", alignItems: "center", justifyContent: "center" }}>
                            <h2 style={{ fontSize: "50px", color: "#1F2937", marginBottom: "60px" }}>Bienvenue / Nanga Def / مرحبًا</h2>
                            <div style={{ display: "flex", gap: "40px" }}>
                                <div style={{ padding: "40px 80px", border: "4px solid #E5E7EB", borderRadius: "20px", fontSize: "36px", fontWeight: "bold" }}>🇫🇷 Français</div>
                                <div style={{ padding: "40px 80px", border: "4px solid #008000", backgroundColor: "#F0FDF4", borderRadius: "20px", fontSize: "36px", fontWeight: "bold", color: "#008000", transform: `scale(${spring({ frame: frame - 220, fps, config: { damping: 10 } }) > 0.5 ? 1.05 : 1})` }}>🇸🇳 Wolof</div>
                                <div style={{ padding: "40px 80px", border: "4px solid #E5E7EB", borderRadius: "20px", fontSize: "36px", fontWeight: "bold" }}>🇸🇦 Arabe</div>
                            </div>
                            {/* Fake cursor interact */}
                            <div style={{ position: "absolute", top: interpolate(frame, [180, 220], [600, 360]), left: interpolate(frame, [180, 220], [800, 600]), width: "40px", height: "40px", borderRadius: "20px", backgroundColor: "rgba(0,0,0,0.3)", zIndex: 100 }} />
                        </AbsoluteFill>

                        {/* Étape 2 : Services */}
                        <AbsoluteFill style={{ top: "100px", opacity: step2Opacity, padding: "60px" }}>
                            <h2 style={{ fontSize: "40px", color: "#1F2937", marginBottom: "40px", textAlign: "center" }}>Fi nga bëgg taalal ? (Où souhaitez-vous aller ?)</h2>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
                                <div style={{ backgroundColor: "#FEE2E2", padding: "40px", borderRadius: "20px", display: "flex", alignItems: "center" }}><MapPin color="#DC2626" size={60} style={{ marginRight: "20px" }} /><span style={{ fontSize: "36px", fontWeight: "bold", color: "#DC2626" }}>Urgences</span></div>
                                <div style={{ backgroundColor: "#FAE8FF", padding: "40px", borderRadius: "20px", display: "flex", alignItems: "center", transform: `scale(${spring({ frame: frame - 340, fps, config: { damping: 10 } }) > 0.5 ? 1.05 : 1})`, border: spring({ frame: frame - 340, fps }) > 0.5 ? "4px solid #D946EF" : "none" }}><Heart color="#D946EF" size={60} style={{ marginRight: "20px" }} /><span style={{ fontSize: "36px", fontWeight: "bold", color: "#D946EF" }}>Maternité</span></div>
                                <div style={{ backgroundColor: "#DBEAFE", padding: "40px", borderRadius: "20px", display: "flex", alignItems: "center" }}><Search color="#2563EB" size={60} style={{ marginRight: "20px" }} /><span style={{ fontSize: "36px", fontWeight: "bold", color: "#2563EB" }}>Consultation</span></div>
                                <div style={{ backgroundColor: "#DCFCE7", padding: "40px", borderRadius: "20px", display: "flex", alignItems: "center" }}><Map color="#16A34A" size={60} style={{ marginRight: "20px" }} /><span style={{ fontSize: "36px", fontWeight: "bold", color: "#16A34A" }}>Pharmacie</span></div>
                            </div>
                            {/* Fake cursor interact */}
                            <div style={{ position: "absolute", top: interpolate(frame, [300, 340], [600, 260]), left: interpolate(frame, [300, 340], [800, 800]), width: "40px", height: "40px", borderRadius: "20px", backgroundColor: "rgba(0,0,0,0.3)", zIndex: 100 }} />
                        </AbsoluteFill>

                        {/* Étape 3 : Navigation */}
                        <AbsoluteFill style={{ top: "100px", opacity: step3Opacity, padding: "40px", display: "flex", flexDirection: "row", gap: "40px" }}>
                            <div style={{ flex: 2, backgroundColor: "#E5E7EB", borderRadius: "20px", position: "relative", overflow: "hidden" }}>
                                {/* Simulated 3D Map Map Area */}
                                <div style={{ width: "100%", height: "100%", backgroundColor: "#D1D5DB", display: "flex", justifyContent: "center", alignItems: "center" }}>
                                    <Map size={120} color="#9CA3AF" />
                                    <div style={{ position: "absolute", border: "4px dashed #008000", width: "400px", height: "200px", borderRadius: "100px" }} />
                                </div>
                            </div>
                            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
                                <h2 style={{ fontSize: "36px", fontWeight: "bold", color: "#1F2937" }}>Maternité</h2>
                                <div style={{ display: "flex", alignItems: "center", gap: "15px", fontSize: "24px", color: "#4B5563" }}><Clock size={32} /> <span>3 min de marche</span></div>
                                <div style={{ display: "flex", alignItems: "center", gap: "15px", fontSize: "24px", color: "#4B5563" }}><MapPin size={32} /> <span>Bâtiment B - 1er Étage</span></div>

                                <div style={{ flex: 1 }} />

                                <h3 style={{ fontSize: "24px", fontWeight: "bold" }}>Obtenir l'itinéraire</h3>
                                <div style={{ backgroundColor: "#F3F4F6", padding: "20px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "space-between", transform: `scale(${spring({ frame: frame - 500, fps, config: { damping: 10 } }) > 0.5 ? 1.05 : 1})`, border: spring({ frame: frame - 500, fps }) > 0.5 ? "2px solid #008000" : "none" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "15px" }}><QrCode size={40} color="#008000" /><span style={{ fontSize: "24px", fontWeight: "bold" }}>Scanner QR</span></div>
                                    <div style={{ width: "80px", height: "80px", backgroundColor: "white", borderRadius: "10px" }} />
                                </div>
                                <div style={{ backgroundColor: "#F3F4F6", padding: "20px", borderRadius: "15px", display: "flex", alignItems: "center", gap: "15px", opacity: 0.5 }}>
                                    <span style={{ fontSize: "24px", fontWeight: "bold" }}>🖨️ Imprimer Ticket</span>
                                </div>
                            </div>
                            {/* Fake cursor interact */}
                            <div style={{ position: "absolute", top: interpolate(frame, [460, 500], [600, 480]), left: interpolate(frame, [460, 500], [800, 1000]), width: "40px", height: "40px", borderRadius: "20px", backgroundColor: "rgba(0,0,0,0.3)", zIndex: 100 }} />
                        </AbsoluteFill>

                    </div>
                </AbsoluteFill>
            </Sequence>

            {/* SCENE 3 : Final Benefits */}
            <Sequence from={595}>
                <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "#008000", opacity: benefitsOpacity }}>
                    <h1 style={{ fontSize: "80px", color: "white", fontWeight: "bold", marginBottom: "80px" }}>Pourquoi Loc-Hops ?</h1>

                    <div style={{ display: "flex", gap: "60px", transform: `translateY(${100 - (benefitsY * 100)}px)` }}>
                        <div style={{ backgroundColor: "white", padding: "60px", borderRadius: "30px", width: "350px", textAlign: "center" }}>
                            <div style={{ fontSize: "80px", marginBottom: "30px" }}>😌</div>
                            <h3 style={{ fontSize: "36px", color: "#1F2937", fontWeight: "bold" }}>Réduction du stress</h3>
                        </div>
                        <div style={{ backgroundColor: "white", padding: "60px", borderRadius: "30px", width: "350px", textAlign: "center", transform: `translateY(${200 - (spring({ frame: frame - 610, fps }) * 200)}px)` }}>
                            <div style={{ fontSize: "80px", marginBottom: "30px" }}>⏱️</div>
                            <h3 style={{ fontSize: "36px", color: "#1F2937", fontWeight: "bold" }}>Gain de temps</h3>
                        </div>
                        <div style={{ backgroundColor: "white", padding: "60px", borderRadius: "30px", width: "350px", textAlign: "center", transform: `translateY(${300 - (spring({ frame: frame - 625, fps }) * 300)}px)` }}>
                            <div style={{ fontSize: "80px", marginBottom: "30px" }}>🚶‍♂️</div>
                            <h3 style={{ fontSize: "36px", color: "#1F2937", fontWeight: "bold" }}>Autonomie</h3>
                        </div>
                    </div>
                </AbsoluteFill>
            </Sequence>

        </AbsoluteFill>
    );
};
