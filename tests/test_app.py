import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

@pytest.fixture
def driver():
    options = Options()
    options.add_argument("--headless")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    browser = webdriver.Chrome(options=options)
    yield browser
    browser.quit()

def test_homepage_title(driver):
    driver.get("http://web-app:3000")
    assert "CSC336 DevOps App" in driver.title

def test_add_note_to_database(driver):
    driver.get("http://web-app:3000")
    input_field = driver.find_element(By.NAME, "note")
    input_field.send_keys("Automated Selenium Entry")
    input_field.submit()
    assert "Automated Selenium Entry" in driver.page_source
