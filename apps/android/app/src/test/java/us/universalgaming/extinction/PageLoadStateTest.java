package us.universalgaming.extinction;

import org.junit.Test;
import static org.junit.Assert.*;

public class PageLoadStateTest {
    private static final String HOME="https://universal-gaming.github.io/Project-Extinction-/";
    private static final String MAP="https://universal-gaming.github.io/UGN-Project-Extintion-Map/?edition=71";

    @Test public void mainPageFailureRetainsFullRetryAddress() {
        PageLoadState s=new PageLoadState(HOME); s.start(MAP);
        assertTrue(s.fail(MAP,true)); assertTrue(s.isFailed()); assertEquals(MAP,s.retryUrl());
        s.start(MAP); assertFalse(s.isFailed());
    }
    @Test public void missingImageCannotCoverHealthyPage() {
        PageLoadState s=new PageLoadState(HOME); s.start(MAP);
        assertFalse(s.fail(MAP+"/image.png",false)); assertFalse(s.isFailed());
    }
    @Test public void lateFailureCannotReplaceNewNavigation() {
        PageLoadState s=new PageLoadState(HOME); s.start(MAP); s.start(HOME);
        assertFalse(s.fail(MAP,true)); assertFalse(s.isFailed()); assertEquals(HOME,s.retryUrl());
    }
    @Test public void failedRedirectUsesActualTopLevelDestination() {
        PageLoadState s=new PageLoadState(HOME); s.start(HOME);
        s.start(MAP); // Allowed main-frame redirect callback updates the target.
        assertTrue(s.fail(MAP,true)); assertEquals(MAP,s.retryUrl());
    }
    @Test public void untrustedDestinationsCannotBecomeRetryTargets() {
        PageLoadState s=new PageLoadState(HOME);
        for(String u:new String[]{"javascript:alert(1)","file:///sdcard/test.html","http://universalgaming.us/",
                "https://universalgaming.us.evil.test/","https://eviluniversalgaming.us/",
                "https://user@universalgaming.us/","https://universalgaming.us:8443/"}) {
            assertFalse(u,PageLoadState.allowed(u)); assertFalse(s.start(u)); assertFalse(s.fail(u,true));
        }
        assertEquals(HOME,s.retryUrl());
    }
    @Test public void officialSubdomainsAndMapRemainUsable() {
        assertTrue(PageLoadState.allowed(HOME)); assertTrue(PageLoadState.allowed(MAP));
        assertTrue(PageLoadState.allowed("https://discord.universalgaming.us/"));
    }
    @Test public void oldMapCompletionCannotFullscreenNewHomeNavigation() {
        PageLoadState s=new PageLoadState(HOME); s.start(MAP); assertTrue(s.isCurrent(MAP));
        s.start(HOME); assertFalse(s.isCurrent(MAP)); assertTrue(s.isCurrent(HOME));
    }
}
