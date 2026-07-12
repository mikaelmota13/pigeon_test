package com.pigeon.launcher;

import javax.swing.*;
import java.awt.*;
import java.net.URI;

public class PigeonLauncher {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame frame = new JFrame("CLÍNICA HUMANA");
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            frame.setSize(360, 140);
            frame.setLayout(new BorderLayout());

            JButton startBtn = new JButton("Iniciar Sistema");
            startBtn.addActionListener(e -> {
                try {
                    if (Desktop.isDesktopSupported() && Desktop.getDesktop().isSupported(Desktop.Action.BROWSE)) {
                        Desktop.getDesktop().browse(new URI("http://localhost:8080/"));
                    } else {
                        JOptionPane.showMessageDialog(frame, "Abra o sistema em http://localhost:8080/");
                    }
                } catch (Exception ex) {
                    JOptionPane.showMessageDialog(frame, "Erro ao abrir o navegador: " + ex.getMessage());
                }
            });

            JPanel panel = new JPanel();
            panel.add(startBtn);
            frame.add(panel, BorderLayout.CENTER);

            frame.setLocationRelativeTo(null);
            frame.setVisible(true);
        });
    }
}
