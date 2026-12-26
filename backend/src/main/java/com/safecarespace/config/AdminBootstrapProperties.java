package com.safecarespace.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@ConfigurationProperties(prefix = "app.bootstrap")
public class AdminBootstrapProperties {

    private boolean enabled = false;
    private boolean syncDevAdmins = false;
    private List<AdminSeedAccount> admins = new ArrayList<>();

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public boolean isSyncDevAdmins() {
        return syncDevAdmins;
    }

    public void setSyncDevAdmins(boolean syncDevAdmins) {
        this.syncDevAdmins = syncDevAdmins;
    }

    public List<AdminSeedAccount> getAdmins() {
        return admins;
    }

    public void setAdmins(List<AdminSeedAccount> admins) {
        this.admins = admins;
    }

    public static class AdminSeedAccount {
        private String fullName;
        private String email;
        private String phone;
        private String password;

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public boolean isConfigured() {
            return email != null && !email.isBlank()
                    && password != null && !password.isBlank()
                    && fullName != null && !fullName.isBlank();
        }
    }
}
