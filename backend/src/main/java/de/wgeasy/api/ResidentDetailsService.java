package de.wgeasy.api;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import java.util.Locale;
@Service
public class ResidentDetailsService implements UserDetailsService {
    private final ResidentRepository residents;
    public ResidentDetailsService(ResidentRepository residents){this.residents=residents;}
    @Override public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Resident resident=residents.findByEmail(email.toLowerCase(Locale.ROOT)).orElseThrow(()->new UsernameNotFoundException("Konto nicht gefunden"));
        return User.withUsername(resident.getEmail()).password(resident.getPasswordHash()).roles("MEMBER").build();
    }
}
