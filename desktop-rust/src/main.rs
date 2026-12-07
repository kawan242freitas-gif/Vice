#![windows_subsystem = "windows"]

use eframe::egui;
use egui_lucide::Lucide;

const BACKGROUND: egui::Color32 = egui::Color32::from_rgb(9, 10, 12);
const RAIL: egui::Color32 = egui::Color32::from_rgb(15, 17, 22);
const MAIN_SURFACE: egui::Color32 = egui::Color32::from_rgb(10, 11, 14);
const SURFACE: egui::Color32 = egui::Color32::from_rgb(23, 25, 31);
const SURFACE_RAISED: egui::Color32 = egui::Color32::from_rgb(35, 37, 45);
const BORDER: egui::Color32 = egui::Color32::from_rgb(51, 54, 64);
const ACCENT: egui::Color32 = egui::Color32::from_rgb(104, 109, 255);
const TEXT_PRIMARY: egui::Color32 = egui::Color32::from_rgb(243, 244, 247);
const TEXT_MUTED: egui::Color32 = egui::Color32::from_rgb(150, 155, 168);
const SUCCESS: egui::Color32 = egui::Color32::from_rgb(69, 197, 138);
const DANGER: egui::Color32 = egui::Color32::from_rgb(236, 91, 110);
const COMPOSER_HEIGHT: f32 = 62.0;

const POLCORD_CHANNELS: &[&str] = &["geral", "anúncios", "ideias"];
const GROUP_CHANNELS: &[&str] = &["bate-papo", "clips"];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum View {
    Home,
    Server,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum HomeSection {
    Friends,
    Nitro,
    Shop,
    Quests,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum FriendFilter {
    Available,
    All,
}

struct ChatMessage {
    author: &'static str,
    body: String,
    time: &'static str,
    mine: bool,
}

struct Friend {
    name: &'static str,
    note: &'static str,
    status: &'static str,
}

const FRIENDS: &[Friend] = &[
    Friend { name: "! Mia", note: "We Are Bulletproof", status: "Disponível" },
    Friend { name: "! salem", note: "não pisa em rabo de cobra", status: "Ocupado" },
    Friend { name: "! Scarlett", note: "Com as cartas do jogo", status: "Ocupado" },
    Friend { name: "! ThRangel", note: "Não perturbar", status: "Ocupado" },
    Friend { name: "! TCh", note: "Ela baila sola", status: "Ocupado" },
    Friend { name: "! wiki", note: "Não perturbar", status: "Ocupado" },
    Friend { name: "! PH Trem", note: "Grand Theft Auto VI", status: "Ocupado" },
    Friend { name: "! Delacruz", note: "P1", status: "Ausente" },
    Friend { name: "! Mxrcos", note: "Não perturbar", status: "Disponível" },
];

const ACTIVE_NOW: &[(&str, &str, &str)] = &[
    ("Jack, BH e 1 outro", "Canal de voz", "PAQUISTÃO PRL"),
    ("Magella91 e HATAKE", "Canal de voz", "Caps · Geral"),
    ("Bibo Samme", "Minecraft", "Just played Minecraft"),
    ("Maverick", "GTA V", "Clipping GTA V"),
];

struct PolcordApp {
    view: View,
    active_server: usize,
    active_channel: &'static str,
    home_section: HomeSection,
    friend_filter: FriendFilter,
    sidebar_search: String,
    friend_search: String,
    draft: String,
    messages: Vec<ChatMessage>,
}

impl Default for PolcordApp {
    fn default() -> Self {
        Self {
            view: View::Home,
            active_server: 0,
            active_channel: "geral",
            home_section: HomeSection::Friends,
            friend_filter: FriendFilter::Available,
            sidebar_search: String::new(),
            friend_search: String::new(),
            draft: String::new(),
            messages: Self::preview_messages(0, "geral"),
        }
    }
}

impl PolcordApp {
    fn icon(icon: Lucide, size: f32, color: egui::Color32) -> egui_lucide::LucideIcon {
        icon.size(size).stroke_width(1.8).color(color)
    }

    fn icon_button(
        ui: &mut egui::Ui,
        icon: Lucide,
        size: f32,
        fill: egui::Color32,
        color: egui::Color32,
        enabled: bool,
    ) -> egui::Response {
        let button = egui::Button::image(Self::icon(icon, size, color).image()).fill(fill);
        if enabled {
            ui.add(button)
        } else {
            ui.add_enabled(false, button)
        }
    }

    fn icon_text_button(
        ui: &mut egui::Ui,
        icon: Lucide,
        label: &str,
        fill: egui::Color32,
        color: egui::Color32,
        enabled: bool,
    ) -> egui::Response {
        let button = egui::Button::image_and_text(
            Self::icon(icon, 16.0, color).image(),
            egui::RichText::new(label).color(color),
        )
        .fill(fill);
        if enabled {
            ui.add(button)
        } else {
            ui.add_enabled(false, button)
        }
    }

    fn server_name(&self) -> &'static str {
        match self.active_server {
            0 => "POLCORD",
            _ => "GRUPO LOCAL",
        }
    }

    fn channels(&self) -> &'static [&'static str] {
        match self.active_server {
            0 => POLCORD_CHANNELS,
            _ => GROUP_CHANNELS,
        }
    }

    fn preview_messages(server: usize, channel: &'static str) -> Vec<ChatMessage> {
        if server == 0 && channel == "geral" {
            return vec![
                ChatMessage {
                    author: "POLCORD",
                    body: "A migração para o aplicativo nativo em Rust começou.".to_owned(),
                    time: "agora",
                    mine: false,
                },
                ChatMessage {
                    author: "Sistema",
                    body: "Esta é uma prévia local. O texto fica apenas na memória do app.".to_owned(),
                    time: "agora",
                    mine: false,
                },
            ];
        }

        vec![ChatMessage {
            author: if server == 0 { "POLCORD" } else { "Grupo" },
            body: format!("Prévia local do canal #{channel}."),
            time: "agora",
            mine: false,
        }]
    }

    fn select_home(&mut self) {
        self.view = View::Home;
        self.draft.clear();
    }

    fn select_server(&mut self, server: usize) {
        self.view = View::Server;
        self.active_server = server.min(1);
        self.active_channel = self.channels()[0];
        self.messages = Self::preview_messages(self.active_server, self.active_channel);
        self.draft.clear();
    }

    fn select_channel(&mut self, channel: &'static str) {
        if !self.channels().contains(&channel) {
            return;
        }
        self.view = View::Server;
        self.active_channel = channel;
        self.messages = Self::preview_messages(self.active_server, channel);
        self.draft.clear();
    }

    fn send_draft(&mut self) {
        let body = self.draft.trim();
        if body.is_empty() {
            return;
        }

        self.messages.push(ChatMessage {
            author: "Você",
            body: body.to_owned(),
            time: "agora",
            mine: true,
        });
        self.draft.clear();
    }

    fn draw_avatar(ui: &mut egui::Ui, initials: &str, status: egui::Color32, size: f32) {
        let (rect, _) = ui.allocate_exact_size(egui::vec2(size, size), egui::Sense::hover());
        let painter = ui.painter();
        let center = rect.center();
        painter.circle_filled(center, size * 0.46, egui::Color32::from_rgb(62, 67, 80));
        painter.text(
            center,
            egui::Align2::CENTER_CENTER,
            initials,
            egui::FontId::proportional((size * 0.28).max(10.0)),
            TEXT_PRIMARY,
        );
        painter.circle_filled(
            rect.right_bottom() - egui::vec2(size * 0.08, size * 0.08),
            (size * 0.14).max(4.0),
            status,
        );
    }

    fn render_user_card(ui: &mut egui::Ui) {
        let width = ui.available_width();
        let (response, painter) = ui.allocate_painter(egui::vec2(width, 62.0), egui::Sense::hover());
        let rect = response.rect;
        let card_fill = egui::Color32::from_rgb(55, 57, 65);

        painter.rect_filled(rect, 8.0, card_fill);
        painter.add(egui::Shape::convex_polygon(
            vec![
                rect.left_top(),
                egui::pos2(rect.left() + rect.width() * 0.48, rect.top()),
                egui::pos2(rect.left() + rect.width() * 0.30, rect.bottom()),
                rect.left_bottom(),
            ],
            egui::Color32::from_rgba_unmultiplied(20, 22, 28, 76),
            egui::Stroke::NONE,
        ));
        painter.add(egui::Shape::convex_polygon(
            vec![
                egui::pos2(rect.right() - 112.0, rect.top()),
                rect.right_top(),
                rect.right_bottom(),
                egui::pos2(rect.right() - 184.0, rect.bottom()),
            ],
            egui::Color32::from_rgba_unmultiplied(125, 128, 139, 32),
            egui::Stroke::NONE,
        ));
        painter.line_segment(
            [egui::pos2(rect.right() - 160.0, rect.top()), egui::pos2(rect.right() - 88.0, rect.bottom())],
            egui::Stroke::new(1.0, egui::Color32::from_rgba_unmultiplied(230, 232, 240, 34)),
        );
        painter.rect_stroke(
            rect,
            8.0,
            egui::Stroke::new(1.0, egui::Color32::from_rgba_unmultiplied(150, 153, 165, 150)),
            egui::StrokeKind::Inside,
        );

        let inner = rect.shrink2(egui::vec2(10.0, 6.0));
        let avatar_rect = egui::Rect::from_min_size(
            egui::pos2(inner.left(), inner.center().y - 18.0),
            egui::vec2(36.0, 36.0),
        );
        ui.scope_builder(egui::UiBuilder::new().max_rect(avatar_rect), |ui| {
            Self::draw_avatar(ui, "S", egui::Color32::from_rgb(115, 120, 134), 36.0);
        });

        let text_rect = egui::Rect::from_min_size(
            egui::pos2(inner.left() + 43.0, inner.top()),
            egui::vec2(72.0, 44.0),
        );
        ui.scope_builder(
            egui::UiBuilder::new()
                .max_rect(text_rect)
                .layout(egui::Layout::top_down(egui::Align::Min)),
            |ui| {
                ui.label(egui::RichText::new("SUBLIME").strong().color(TEXT_PRIMARY));
                ui.label(egui::RichText::new("○ Invisível").size(11.0).color(TEXT_MUTED));
            },
        );

        let button_rect = |right: f32, width: f32| {
            egui::Rect::from_min_size(
                egui::pos2(right - width, inner.center().y - 14.0),
                egui::vec2(width, 28.0),
            )
        };
        let settings_rect = button_rect(inner.right(), 22.0);
        let headphones_rect = button_rect(settings_rect.left() - 3.0, 22.0);
        let chevron_rect = button_rect(headphones_rect.left() - 3.0, 22.0);
        let mic_rect = button_rect(chevron_rect.left() - 3.0, 22.0);
        let muted_rect = egui::Rect::from_min_size(
            egui::pos2(mic_rect.left() - 33.0, inner.center().y - 15.0),
            egui::vec2(30.0, 30.0),
        );

        ui.put(
            settings_rect,
            egui::Button::image(Self::icon(Lucide::Settings, 17.0, TEXT_PRIMARY).image())
                .fill(egui::Color32::TRANSPARENT),
        )
        .on_hover_text("Configurações");
        ui.put(
            headphones_rect,
            egui::Button::image(Self::icon(Lucide::Headphones, 17.0, TEXT_PRIMARY).image())
                .fill(egui::Color32::TRANSPARENT),
        )
        .on_hover_text("Desativar áudio");
        ui.put(
            chevron_rect,
            egui::Button::image(Self::icon(Lucide::ChevronDown, 15.0, TEXT_MUTED).image())
                .fill(egui::Color32::TRANSPARENT),
        )
        .on_hover_text("Opções de voz");
        ui.put(
            mic_rect,
            egui::Button::image(Self::icon(Lucide::Mic, 17.0, TEXT_PRIMARY).image())
                .fill(egui::Color32::TRANSPARENT),
        )
        .on_hover_text("Silenciar");
        ui.put(
            muted_rect,
            egui::Button::image(Self::icon(Lucide::MicOff, 17.0, DANGER).image())
                .fill(egui::Color32::from_rgba_unmultiplied(122, 38, 51, 210)),
        )
        .on_hover_text("Microfone silenciado");
    }

    fn render_server_rail(&mut self, ui: &mut egui::Ui) {
        ui.vertical_centered(|ui| {
            ui.add_space(14.0);

            let home_fill = if self.view == View::Home { ACCENT } else { SURFACE_RAISED };
            if ui
                .add_sized([40.0, 40.0], egui::Button::image(Self::icon(Lucide::House, 20.0, TEXT_PRIMARY).image()).fill(home_fill))
                .on_hover_text("Página inicial")
                .clicked()
            {
                self.select_home();
            }
            ui.add_space(12.0);

            for (index, label) in [(0, "S"), (1, "G")] {
                let selected = self.view == View::Server && self.active_server == index;
                let fill = if selected { ACCENT } else { SURFACE_RAISED };
                if ui
                    .add_sized(
                        [40.0, 40.0],
                        egui::Button::image_and_text(
                            Self::icon(if index == 0 { Lucide::Server } else { Lucide::Users }, 18.0, TEXT_PRIMARY).image(),
                            egui::RichText::new(label).color(TEXT_PRIMARY),
                        ).fill(fill),
                    )
                    .on_hover_text(self.server_name())
                    .clicked()
                {
                    self.select_server(index);
                }
                ui.add_space(10.0);
            }

            ui.add_enabled(
                false,
                egui::Button::image(Self::icon(Lucide::Plus, 18.0, TEXT_MUTED).image()).fill(SURFACE_RAISED),
            )
            .on_hover_text("Adicionar servidor será conectado ao backend.");
        });
    }

    fn render_home_sidebar(&mut self, ui: &mut egui::Ui) {
        let content_width = (ui.available_width() - 24.0).max(220.0);
        ui.add_space(12.0);
        ui.add_sized(
            [content_width, 34.0],
            egui::TextEdit::singleline(&mut self.sidebar_search).hint_text("Encontre ou comece uma conversa"),
        );
        ui.add_space(10.0);

        for (section, icon, label) in [
            (HomeSection::Friends, Lucide::Users, "Amigos"),
            (HomeSection::Nitro, Lucide::Gem, "Página do Nitro"),
            (HomeSection::Shop, Lucide::Store, "Loja"),
            (HomeSection::Quests, Lucide::ListChecks, "Missões"),
        ] {
            let selected = self.home_section == section;
            let fill = if selected { SURFACE_RAISED } else { egui::Color32::TRANSPARENT };
            if ui
                .add_sized(
                    [content_width, 36.0],
                    egui::Button::image_and_text(
                        Self::icon(icon, 16.0, if selected { TEXT_PRIMARY } else { TEXT_MUTED }).image(),
                        egui::RichText::new(label).color(if selected { TEXT_PRIMARY } else { TEXT_MUTED }),
                    ).fill(fill),
                )
                .clicked()
            {
                self.home_section = section;
            }
        }

        ui.separator();
        ui.horizontal(|ui| {
            ui.label(egui::RichText::new("MENSAGENS DIRETAS").size(11.0).strong().color(TEXT_MUTED));
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                ui.label(egui::RichText::new("+").size(18.0).color(TEXT_MUTED));
            });
        });

        let dm_preview = [
            ("JACK", "", DANGER),
            ("lovely", "DV", SUCCESS),
            ("Brava Loja", "loja.brava.gg", SUCCESS),
            ("BH ABI", "Em voz", DANGER),
            ("Balanho", "P1", DANGER),
            ("IGOR", "777", DANGER),
            ("Discord", "Mensagem Oficial", SUCCESS),
            ("abreu", "myself and I", DANGER),
            ("Barbie", "PRT", SUCCESS),
        ];

        let dm_height = (ui.available_height() - 86.0).max(120.0);
        egui::ScrollArea::vertical().max_height(dm_height).show(ui, |ui| {
            for (name, note, status) in dm_preview {
                ui.horizontal(|ui| {
                    Self::draw_avatar(ui, &name[..name.chars().take(2).map(char::len_utf8).sum()], status, 30.0);
                ui.vertical(|ui| {
                        ui.label(egui::RichText::new(name).color(TEXT_PRIMARY));
                        if !note.is_empty() {
                            ui.label(egui::RichText::new(note).size(11.0).color(TEXT_MUTED));
                        }
                    });
                });
                ui.add_space(7.0);
            }
        });

        ui.add_space(8.0);
        Self::render_user_card(ui);
    }

    fn render_home_header(&self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            ui.add_space(16.0);
        ui.add(Self::icon(Lucide::Users, 17.0, TEXT_PRIMARY));
        ui.label(egui::RichText::new("Amigos").size(16.0).strong().color(TEXT_PRIMARY));
            ui.separator();
            ui.add_enabled(false, egui::Button::new("Disponível").fill(SURFACE_RAISED));
            ui.add_enabled(false, egui::Button::new("Todos").fill(egui::Color32::TRANSPARENT));
            ui.add_enabled(false, egui::Button::new("Adicionar amigo").fill(ACCENT));
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                ui.add_space(16.0);
                ui.label(egui::RichText::new("Controles em migração").size(10.0).color(TEXT_MUTED));
            });
        });
    }

    fn render_home_main(&mut self, ui: &mut egui::Ui) {
        egui::Frame::new()
            .fill(MAIN_SURFACE)
            .inner_margin(egui::Margin::symmetric(32, 0))
            .show(ui, |ui| match self.home_section {
                HomeSection::Friends => {
                    ui.add_space(12.0);
                    egui::Frame::new()
                        .fill(egui::Color32::from_rgb(16, 17, 21))
                        .stroke(egui::Stroke::new(1.0, BORDER))
                        .show(ui, |ui| {
                            ui.set_width(ui.available_width());
                            ui.add_sized(
                                [ui.available_width(), 38.0],
                                egui::TextEdit::singleline(&mut self.friend_search).hint_text("Buscar amigos"),
                            );
                        });
                    ui.add_space(14.0);
                    ui.horizontal(|ui| {
                        ui.label(egui::RichText::new("Online — 97").strong().color(TEXT_PRIMARY));
                        ui.add_space(8.0);
                        if ui
                            .selectable_label(self.friend_filter == FriendFilter::Available, "Disponível")
                            .clicked()
                        {
                            self.friend_filter = FriendFilter::Available;
                        }
                        if ui
                            .selectable_label(self.friend_filter == FriendFilter::All, "Todos")
                            .clicked()
                        {
                            self.friend_filter = FriendFilter::All;
                        }
                    });
                    ui.separator();

                    let query = self.friend_search.trim().to_lowercase();
                    for friend in FRIENDS {
                        if self.friend_filter == FriendFilter::Available && friend.status == "Offline" {
                            continue;
                        }
                        if !query.is_empty() && !friend.name.to_lowercase().contains(&query) {
                            continue;
                        }
                        let initials = friend.name.chars().take(2).collect::<String>();
                        let status_color = match friend.status {
                            "Disponível" => SUCCESS,
                            "Ausente" => TEXT_MUTED,
                            _ => DANGER,
                        };
                        ui.allocate_ui_with_layout(
                            egui::vec2(ui.available_width(), 62.0),
                            egui::Layout::left_to_right(egui::Align::Center),
                            |ui| {
                                Self::draw_avatar(ui, &initials, status_color, 36.0);
                                ui.add_space(10.0);
                                ui.vertical(|ui| {
                                    ui.label(egui::RichText::new(friend.name).strong().color(TEXT_PRIMARY));
                                    ui.label(egui::RichText::new(format!("{} · {}", friend.status, friend.note)).size(11.0).color(TEXT_MUTED));
                                });
                                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                    Self::icon_button(ui, Lucide::EllipsisVertical, 16.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false)
                                        .on_hover_text("Mais opções");
                                    Self::icon_button(ui, Lucide::MessageCircle, 16.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false)
                                        .on_hover_text("Enviar mensagem");
                                });
                            },
                        );
                        ui.separator();
                    }
                }
                section => {
                    let label = match section {
                        HomeSection::Nitro => "Página do Nitro",
                        HomeSection::Shop => "Loja",
                        HomeSection::Quests => "Missões",
                        HomeSection::Friends => "Amigos",
                    };
                    ui.centered_and_justified(|ui| {
                        ui.label(egui::RichText::new(format!("{label}\n\nEsta seção será migrada na próxima etapa.")).color(TEXT_MUTED));
                    });
                }
            });
    }

    fn render_active_now(&self, ui: &mut egui::Ui) {
        egui::Frame::new()
            .inner_margin(egui::Margin::symmetric(14, 0))
            .show(ui, |ui| {
                ui.add_space(14.0);
                ui.label(egui::RichText::new("ATIVO AGORA").size(12.0).strong().color(TEXT_PRIMARY));
                ui.add_space(8.0);
                for (index, (name, game, activity)) in ACTIVE_NOW.iter().enumerate() {
                    egui::Frame::new()
                        .fill(SURFACE)
                        .stroke(egui::Stroke::new(1.0, BORDER))
                        .show(ui, |ui| {
                            ui.set_width(ui.available_width());
                            ui.set_min_height(if index > 1 { 148.0 } else { 112.0 });
                            ui.horizontal(|ui| {
                                let status = if index == 1 { DANGER } else { SUCCESS };
                                Self::draw_avatar(ui, &name.chars().take(2).collect::<String>(), status, 34.0);
                                ui.vertical(|ui| {
                                    ui.label(egui::RichText::new(*name).strong().color(TEXT_PRIMARY));
                                    ui.label(egui::RichText::new(*game).color(TEXT_MUTED));
                                    ui.label(egui::RichText::new(*activity).size(11.0).color(TEXT_MUTED));
                                });
                            });
                        });
                    ui.add_space(12.0);
                }
            });
    }

    fn render_server_sidebar(&mut self, ui: &mut egui::Ui) {
        ui.add_space(12.0);
        ui.horizontal(|ui| {
            ui.heading(egui::RichText::new(self.server_name()).size(17.0));
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                Self::icon_button(ui, Lucide::ChevronDown, 16.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false)
                    .on_hover_text("Menu do servidor");
            });
        });
        Self::icon_text_button(ui, Lucide::UserPlus, "Convidar para o servidor", egui::Color32::TRANSPARENT, TEXT_MUTED, false);
        ui.separator();

        for (icon, label) in [
            (Lucide::CalendarDays, "Eventos"),
            (Lucide::Users, "Membros"),
            (Lucide::Rocket, "Impulsos de servidor"),
        ] {
            ui.add_sized(
                [ui.available_width(), 32.0],
                egui::Button::image_and_text(
                    Self::icon(icon, 16.0, TEXT_MUTED).image(),
                    egui::RichText::new(label).color(TEXT_MUTED),
                ).fill(egui::Color32::TRANSPARENT),
            );
        }

        ui.separator();
        ui.horizontal(|ui| {
            ui.label(egui::RichText::new("CANAIS DE TEXTO").size(11.0).strong().color(TEXT_MUTED));
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                Self::icon_button(ui, Lucide::Plus, 15.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false);
            });
        });
        let channels = self.channels();
        for &channel in channels {
            let selected = self.active_channel == channel;
            let fill = if selected { SURFACE_RAISED } else { SURFACE };
            if ui
                .add_sized(
                    [ui.available_width(), 34.0],
                    egui::Button::image_and_text(
                        Self::icon(Lucide::Hash, 16.0, if selected { TEXT_PRIMARY } else { TEXT_MUTED }).image(),
                        egui::RichText::new(channel).color(if selected { TEXT_PRIMARY } else { TEXT_MUTED }),
                    ).fill(fill),
                )
                .clicked()
            {
                self.select_channel(channel);
            }
        }

        ui.add_space(12.0);
        ui.horizontal(|ui| {
            ui.label(egui::RichText::new("CANAIS DE VOZ").size(11.0).strong().color(TEXT_MUTED));
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                Self::icon_button(ui, Lucide::Plus, 15.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false);
            });
        });
        ui.add_sized(
            [ui.available_width(), 34.0],
            egui::Button::image_and_text(
                Self::icon(Lucide::Volume2, 16.0, TEXT_MUTED).image(),
                egui::RichText::new("Geral").color(TEXT_MUTED),
            ).fill(egui::Color32::TRANSPARENT),
        );

        ui.separator();
        ui.horizontal(|ui| {
            ui.colored_label(SUCCESS, "●");
            ui.vertical(|ui| {
                ui.label(egui::RichText::new("Você").strong());
                ui.label(egui::RichText::new("Disponível").size(11.0).color(TEXT_MUTED));
            });
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                Self::icon_button(ui, Lucide::Settings, 16.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false)
                    .on_hover_text("Configurações do usuário");
            });
        });
        ui.horizontal(|ui| {
            Self::icon_button(ui, Lucide::Mic, 16.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false)
                .on_hover_text("Silenciar");
            Self::icon_button(ui, Lucide::Headphones, 16.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false)
                .on_hover_text("Desativar áudio");
        });
    }

    fn render_server_header(&self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            ui.add(Self::icon(Lucide::Hash, 18.0, TEXT_PRIMARY));
            ui.label(egui::RichText::new(self.active_channel).size(17.0).strong());
            ui.label(egui::RichText::new("Prévia local").size(11.0).color(TEXT_MUTED));
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                for (icon, label) in [
                    (Lucide::MessageCircle, "Tópicos"),
                    (Lucide::Bell, "Notificações"),
                    (Lucide::Pin, "Mensagens fixadas"),
                    (Lucide::PanelRight, "Lista de membros"),
                    (Lucide::Search, "Buscar"),
                ] {
                    Self::icon_button(ui, icon, 16.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false)
                        .on_hover_text(label);
                }
            });
        });
    }

    fn render_messages(&mut self, ui: &mut egui::Ui) {
        ui.label(egui::RichText::new("Conversas locais mantidas somente enquanto o app estiver aberto.").size(12.0).color(TEXT_MUTED));
        ui.separator();

        egui::ScrollArea::vertical().stick_to_bottom(true).show(ui, |ui| {
            for message in &self.messages {
                let accent = if message.mine { ACCENT } else { TEXT_MUTED };
                ui.horizontal(|ui| {
                    ui.colored_label(accent, "●");
                    ui.vertical(|ui| {
                        ui.horizontal(|ui| {
                            ui.label(egui::RichText::new(message.author).strong());
                            ui.label(egui::RichText::new(message.time).size(11.0).color(TEXT_MUTED));
                        });
                        ui.label(&message.body);
                    });
                });
                ui.add_space(14.0);
            }
        });
    }

    fn render_composer(&mut self, ui: &mut egui::Ui) {
        ui.separator();
        ui.horizontal(|ui| {
            let input = ui.add_sized(
                [(ui.available_width() - 300.0).max(180.0), 36.0],
                egui::TextEdit::singleline(&mut self.draft).hint_text(format!("Conversar em #{}", self.active_channel)),
            );
            for (icon, label) in [
                (Lucide::Paperclip, "Anexar"),
                (Lucide::Gift, "Presente"),
                (Lucide::Sticker, "Figurinhas"),
                (Lucide::Sparkles, "Emoji"),
                (Lucide::AppWindow, "Apps"),
            ] {
                Self::icon_button(ui, icon, 17.0, egui::Color32::TRANSPARENT, TEXT_MUTED, false)
                    .on_hover_text(label);
            }
            let send = ui.add_sized(
                [64.0, 36.0],
                egui::Button::image_and_text(
                    Self::icon(Lucide::SendHorizontal, 16.0, TEXT_PRIMARY).image(),
                    egui::RichText::new("Enviar").color(TEXT_PRIMARY),
                ).fill(ACCENT),
            );
            if send.clicked() || (input.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter))) {
                self.send_draft();
            }
        });
    }

    fn render_members(&self, ui: &mut egui::Ui) {
        ui.add_space(14.0);
        ui.label(egui::RichText::new("ONLINE — 2").size(11.0).strong().color(TEXT_MUTED));
        for name in ["Você", "Sistema"] {
            ui.horizontal(|ui| {
                ui.colored_label(SUCCESS, "●");
                ui.label(name);
            });
            ui.add_space(8.0);
        }
        ui.add_space(16.0);
        ui.label(egui::RichText::new("OFFLINE — 1").size(11.0).strong().color(TEXT_MUTED));
        ui.horizontal(|ui| {
            ui.colored_label(TEXT_MUTED, "●");
            ui.label(egui::RichText::new("Convidado").color(TEXT_MUTED));
        });
    }

    fn render_home(&mut self, ui: &mut egui::Ui) {
        egui::Panel::left("home_sidebar")
            .resizable(false)
            .exact_size(288.0)
            .frame(egui::Frame::new().fill(SURFACE))
            .show(ui, |ui| self.render_home_sidebar(ui));
        egui::Panel::right("active_now")
            .resizable(false)
            .exact_size(348.0)
            .frame(egui::Frame::new().fill(egui::Color32::from_rgb(15, 17, 21)))
            .show(ui, |ui| self.render_active_now(ui));
        egui::Panel::top("home_header")
            .resizable(false)
            .exact_size(50.0)
            .frame(egui::Frame::new().fill(MAIN_SURFACE))
            .show(ui, |ui| self.render_home_header(ui));
        egui::CentralPanel::default().frame(egui::Frame::new().fill(MAIN_SURFACE)).show(ui, |ui| self.render_home_main(ui));
    }

    fn render_server(&mut self, ui: &mut egui::Ui) {
        egui::Panel::left("server_sidebar")
            .resizable(false)
            .exact_size(288.0)
            .frame(egui::Frame::new().fill(SURFACE))
            .show(ui, |ui| self.render_server_sidebar(ui));
        egui::Panel::right("member_list")
            .resizable(false)
            .exact_size(260.0)
            .frame(egui::Frame::new().fill(SURFACE))
            .show(ui, |ui| self.render_members(ui));
        egui::Panel::bottom("composer")
            .resizable(false)
            .exact_size(COMPOSER_HEIGHT)
            .frame(egui::Frame::new().fill(SURFACE))
            .show(ui, |ui| self.render_composer(ui));
        egui::Panel::top("channel_header")
            .resizable(false)
            .exact_size(50.0)
            .frame(egui::Frame::new().fill(SURFACE))
            .show(ui, |ui| self.render_server_header(ui));
        egui::CentralPanel::default().frame(egui::Frame::new().fill(SURFACE)).show(ui, |ui| {
            ui.heading(egui::RichText::new(format!("# {}", self.active_channel)).size(18.0));
            self.render_messages(ui);
        });
    }
}

impl eframe::App for PolcordApp {
    fn ui(&mut self, ui: &mut egui::Ui, _frame: &mut eframe::Frame) {
        egui::Panel::left("server_rail")
            .resizable(false)
            .exact_size(56.0)
            .frame(egui::Frame::new().fill(RAIL))
            .show(ui, |ui| self.render_server_rail(ui));

        match self.view {
            View::Home => self.render_home(ui),
            View::Server => self.render_server(ui),
        }
    }
}

fn main() -> eframe::Result<()> {
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_title("POLCORD")
            .with_inner_size([1280.0, 800.0])
            .with_min_inner_size([960.0, 640.0]),
        ..Default::default()
    };

    eframe::run_native(
        "POLCORD",
        options,
        Box::new(|cc| {
            egui_extras::install_image_loaders(&cc.egui_ctx);
            let mut visuals = egui::Visuals::dark();
            visuals.window_fill = BACKGROUND;
            visuals.panel_fill = BACKGROUND;
            visuals.extreme_bg_color = MAIN_SURFACE;
            visuals.faint_bg_color = BORDER;
            visuals.widgets.noninteractive.bg_fill = egui::Color32::TRANSPARENT;
            visuals.widgets.noninteractive.fg_stroke = egui::Stroke::new(1.0, TEXT_PRIMARY);
            visuals.widgets.inactive.bg_fill = egui::Color32::TRANSPARENT;
            visuals.widgets.inactive.fg_stroke = egui::Stroke::new(1.0, TEXT_PRIMARY);
            visuals.widgets.hovered.bg_fill = SURFACE_RAISED;
            visuals.widgets.hovered.fg_stroke = egui::Stroke::new(1.0, TEXT_PRIMARY);
            visuals.widgets.active.bg_fill = ACCENT;
            visuals.widgets.active.fg_stroke = egui::Stroke::new(1.0, TEXT_PRIMARY);
            visuals.selection.bg_fill = ACCENT;
            visuals.selection.stroke = egui::Stroke::new(1.0, TEXT_PRIMARY);
            cc.egui_ctx.set_visuals(visuals);

            let mut style = (*cc.egui_ctx.style_of(egui::Theme::Dark)).clone();
            style.spacing.item_spacing = egui::vec2(8.0, 6.0);
            style.spacing.button_padding = egui::vec2(11.0, 7.0);
            cc.egui_ctx.set_style_of(egui::Theme::Dark, style);
            Ok(Box::new(PolcordApp::default()))
        }),
    )
}

#[cfg(test)]
mod tests {
    use super::{FriendFilter, PolcordApp, View};

    #[test]
    fn app_starts_on_home_without_persisted_messages() {
        let app = PolcordApp::default();
        assert_eq!(app.view, View::Home);
        assert_eq!(app.friend_filter, FriendFilter::Available);
        assert!(app.draft.is_empty());
    }

    #[test]
    fn local_navigation_changes_server_and_channel_context() {
        let mut app = PolcordApp::default();
        app.select_server(1);
        assert_eq!(app.view, View::Server);
        assert_eq!(app.server_name(), "GRUPO LOCAL");
        assert_eq!(app.active_channel, "bate-papo");

        app.select_channel("clips");
        assert_eq!(app.active_channel, "clips");
        assert!(app.messages[0].body.contains("clips"));

        app.select_home();
        assert_eq!(app.view, View::Home);
    }
}
